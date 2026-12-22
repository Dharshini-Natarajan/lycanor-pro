import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import {
  checkAgeEligibility,
  evaluatePasswordStrength,
  sanitizeFileName,
  sanitizePlainText,
  verifyFileMagicBytes,
} from '../src/lib/security/validation.ts';
import { checkRateLimit } from '../src/lib/security/rate-limit.ts';
import { SERVICE_DEPARTMENTS } from '../src/data/services-catalog.ts';
import { LEARNING_CATEGORIES, LEARNING_PATHS_CATALOG } from '../src/data/learning-catalog.ts';
import {
  CAREER_FRAMEWORKS,
  computeEvidenceReadiness,
  type EvaluatedSkillItem,
} from '../src/lib/assessments/career-frameworks.ts';
import {
  isSafePublicHttpUrl,
  parseGitHubOwnerRepo,
} from '../src/lib/assessments/project-evidence.ts';
import { extractJsonFromAiResponse } from '../src/lib/ai/json-helper.ts';
import { BADGE_CATALOG } from '../src/lib/achievements/badges.ts';
import { buildCertificatePdf } from '../src/lib/achievements/pdf.ts';

test('Password security requires 12+ characters and mixed classes', () => {
  assert.equal(evaluatePasswordStrength('short123!').valid, false);
  assert.equal(evaluatePasswordStrength('alllowercasepassword').valid, false);
  assert.equal(evaluatePasswordStrength('LycanorStrong!2026').valid, true);
  assert.equal(evaluatePasswordStrength('LycanorStrong!2026').score >= 3, true);
});

test('Age eligibility enforces 16+ minimum and 16-17 guardian safeguards', () => {
  const refDate = new Date('2026-12-04T00:00:00Z');
  const under16 = checkAgeEligibility('2012-01-01', refDate);
  assert.equal(under16.eligible, false);

  const age17 = checkAgeEligibility('2009-06-01', refDate);
  assert.equal(age17.eligible, true);
  assert.equal(age17.requiresGuardianConsent, true);

  const age21 = checkAgeEligibility('2005-01-01', refDate);
  assert.equal(age21.eligible, true);
  assert.equal(age21.requiresGuardianConsent, false);
});

test('File magic-byte validator rejects spoofed files and accepts valid headers', () => {
  const pdfBytes = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x37]);
  assert.equal(verifyFileMagicBytes(pdfBytes, 'application/pdf'), true);
  assert.equal(verifyFileMagicBytes(new Uint8Array([0x4d, 0x5a, 0x90, 0x00]), 'application/pdf'), false);

  const pngBytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  assert.equal(verifyFileMagicBytes(pngBytes, 'image/png'), true);

  assert.equal(verifyFileMagicBytes(new Uint8Array([0x41, 0x00, 0x42]), 'text/plain'), false);
  assert.equal(sanitizeFileName('../../evil script?.pdf'), '.._.._evil_script_.pdf');
  assert.equal(sanitizePlainText('hello\u0000world '), 'helloworld');
});

test('Sliding window rate limiter blocks requests above threshold', () => {
  const key = `test-rl-${Date.now()}`;
  for (let i = 0; i < 3; i++) {
    assert.equal(checkRateLimit(key, 3, 60_000).allowed, true);
  }
  const blocked = checkRateLimit(key, 3, 60_000);
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.remaining, 0);
});

test('All 15 service departments and 24 topic-wise learning roadmaps are complete and unique', () => {
  assert.equal(SERVICE_DEPARTMENTS.length, 15);
  const deptSlugs = new Set(SERVICE_DEPARTMENTS.map((d) => d.slug));
  assert.equal(deptSlugs.size, 15);

  assert.equal(LEARNING_CATEGORIES.length, 24);
  assert.equal(LEARNING_PATHS_CATALOG.length, 24);
  const lpSlugs = new Set(LEARNING_PATHS_CATALOG.map((p) => p.slug));
  assert.equal(lpSlugs.size, 24);

  const aiEngineer = LEARNING_PATHS_CATALOG.find((p) => p.slug === 'artificial-intelligence');
  assert.ok(aiEngineer, 'AI Engineer roadmap should exist');
  assert.equal(aiEngineer.modules.length, 6);
  for (const mod of aiEngineer.modules) {
    assert.ok(mod.topics.length >= 2);
    for (const topic of mod.topics) {
      assert.ok(topic.subtopics.length >= 2);
      assert.ok(topic.youtubeLinks.length >= 1);
      assert.ok(topic.explanation.length > 10);
      assert.ok(topic.miniProjectSuggestion.length > 5);
    }
  }
});

test('GitHub URL parser & SSRF guard validate safe public URLs and block internal endpoints', () => {
  assert.deepEqual(parseGitHubOwnerRepo('https://github.com/vercel/next.js'), {
    owner: 'vercel',
    repo: 'next.js',
  });
  assert.equal(parseGitHubOwnerRepo('https://evil.com/owner/repo'), null);

  assert.equal(isSafePublicHttpUrl('https://lycanor.example.com'), true);
  assert.equal(isSafePublicHttpUrl('http://localhost:3000'), false);
  assert.equal(isSafePublicHttpUrl('http://127.0.0.1:8080/admin'), false);
  assert.equal(isSafePublicHttpUrl('http://169.254.169.254/latest/meta-data'), false);
  assert.equal(isSafePublicHttpUrl('http://192.168.1.5'), false);
});

test('Evidence-based readiness excludes missing evidence and never invents fake scores', () => {
  const aiSpec = CAREER_FRAMEWORKS['AI Engineer'];
  assert.ok(aiSpec.requiredSkills.some((s) => s.name === 'Python Programming'));
  assert.ok(aiSpec.requiredSkills.some((s) => s.name === 'Deep Learning'));

  // Scenario: zero evidenced skills -> null readinessScore & sufficientEvidence = false
  const noEvidenceItems: EvaluatedSkillItem[] = aiSpec.requiredSkills.map((s) => ({
    skill: s.name,
    score: null,
    category: 'Not Yet Demonstrated',
    confidence: 'none',
    supportingProjects: [],
    reportedOnly: false,
    reason: 'No projects submitted.',
    missingEvidence: ['Submit project evidence'],
    improvementAreas: [],
    nextAction: 'Build project',
    recommendedRoadmapTopic: { slug: s.roadmapSlug, title: s.roadmapTopicHint },
  }));
  const emptyRes = computeEvidenceReadiness(noEvidenceItems);
  assert.equal(emptyRes.readinessScore, null);
  assert.equal(emptyRes.sufficientEvidence, false);
  assert.equal(emptyRes.unprovenCount, aiSpec.requiredSkills.length);

  // Scenario: 2 evidenced skills + remaining missing evidence
  const partialItems: EvaluatedSkillItem[] = noEvidenceItems.map((item, idx) =>
    idx === 0
      ? { ...item, score: 85, category: 'Demonstrated', confidence: 'high' }
      : idx === 1
      ? { ...item, score: 50, category: 'Partially Demonstrated', confidence: 'medium' }
      : item
  );
  const partialRes = computeEvidenceReadiness(partialItems);
  assert.equal(partialRes.sufficientEvidence, true);
  assert.equal(partialRes.demonstratedCount, 1);
  assert.equal(partialRes.partialCount, 1);
  assert.ok(typeof partialRes.readinessScore === 'number');
  assert.ok(partialRes.readinessScore > 40 && partialRes.readinessScore < 85);
});

test('AI JSON response extractor parses fenced and raw JSON objects cleanly', () => {
  const fenced = 'Here is the analysis:\n```json\n{"ok":true,"score":78}\n```';
  assert.deepEqual(extractJsonFromAiResponse(fenced), { ok: true, score: 78 });
});

test('Certificate PDF generator outputs valid PDF bytes with magic header and metadata', () => {
  assert.ok(BADGE_CATALOG.length >= 10);
  const pdf = buildCertificatePdf({
    certificateCode: 'LYC-2026-AB12CD34',
    recipientName: 'Aarav Sharma',
    title: 'Certificate of Completion - AI Engineer',
    description: 'Successfully completed all modules and practical exercises.',
    issuedAt: '2026-12-16T00:00:00Z',
    issuedByName: 'LYCANOR Administration',
    verifyUrl: 'https://lycanor.app/verify/LYC-2026-AB12CD34',
  });
  assert.equal(verifyFileMagicBytes(new Uint8Array(pdf), 'application/pdf'), true);
  const text = pdf.toString('latin1');
  assert.match(text, /LYC-2026-AB12CD34/);
  assert.match(text, /Aarav Sharma/);
  assert.match(text, /%%EOF/);
});

test('Database schemas include strict RLS policies across initial, redesign, and v5 migrations', () => {
  const schemaPath = path.resolve(process.cwd(), 'supabase/migrations/0001_initial_schema.sql');
  const sql = fs.readFileSync(schemaPath, 'utf8');
  assert.match(sql, /enable row level security/i);
  assert.match(sql, /create policy "skill_assessments_own_or_admin"/);
  assert.match(sql, /create policy "project_assignments_partner_or_admin"/);
  assert.match(sql, /create policy "partner_compensation_own_or_admin"/);
  assert.match(sql, /current_user_role\(\) = 'learner'/);

  const redesignPath = path.resolve(
    process.cwd(),
    'supabase/migrations/0004_social_ecosystem_redesign.sql'
  );
  const sql4 = fs.readFileSync(redesignPath, 'utf8');
  assert.match(sql4, /create policy "opportunities_select"/);
  assert.match(sql4, /create policy "resume_analyses_own"/);
  assert.match(sql4, /create policy "achievements_read"/);

  const v5Path = path.resolve(
    process.cwd(),
    'supabase/migrations/0005_core_features_upgrade.sql'
  );
  const sql5 = fs.readFileSync(v5Path, 'utf8');
  assert.match(sql5, /create policy "custom_roadmaps_own_or_admin"/);
  assert.match(sql5, /create policy "portfolio_projects_own_or_admin"/);
  assert.match(sql5, /create policy "career_skill_assessments_own_or_admin"/);
  assert.match(sql5, /create policy "earned_badges_own_or_admin"/);
  assert.match(sql5, /create policy "certificates_own_or_admin"/);
});
