import crypto from 'node:crypto';
import { createAdminSupabaseClient, createServerSupabaseClient } from '@/lib/supabase/server';
import { BADGE_CATALOG, type BadgeDefinition } from '@/lib/achievements/badges';

export { BADGE_CATALOG, type BadgeDefinition };

function generateCertificateCode(): string {
  const year = new Date().getUTCFullYear();
  const suffix = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `LYC-${year}-${suffix}`;
}

export interface RecognitionSyncResult {
  newlyAwardedBadges: string[];
  newlyIssuedCertificates: string[];
  metrics: {
    completedTopics: number;
    streakCount: number;
    completedRoadmaps: number;
    submittedProjects: number;
    demonstratedSkills: number;
    studyHours: number;
    communityPosts: number;
  };
}

export async function evaluateAndAwardUserRecognition(
  userId: string
): Promise<RecognitionSyncResult> {
  const empty: RecognitionSyncResult = {
    newlyAwardedBadges: [],
    newlyIssuedCertificates: [],
    metrics: {
      completedTopics: 0,
      streakCount: 0,
      completedRoadmaps: 0,
      submittedProjects: 0,
      demonstratedSkills: 0,
      studyHours: 0,
      communityPosts: 0,
    },
  };

  const adminDb = createAdminSupabaseClient();
  const db = adminDb ?? (await createServerSupabaseClient());
  if (!db) return empty;

  const [
    profileRes,
    topicCountRes,
    scheduleRes,
    enrolRes,
    assignSubRes,
    finalProjRes,
    sessionsRes,
    postsRes,
    customRoadmapsRes,
    portfolioRes,
    careerAssessRes,
    existingBadgesRes,
    existingCertsRes,
  ] = await Promise.all([
    db.from('profiles').select('full_name').eq('id', userId).maybeSingle(),
    db
      .from('learning_progress')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('completed', true),
    db.from('study_schedules').select('streak_count').eq('user_id', userId).maybeSingle(),
    db
      .from('user_enrolments')
      .select('id, path_id, progress_percent, status, completed_at, learning_paths(title, category)')
      .eq('user_id', userId),
    db
      .from('assignment_submissions')
      .select('id, status')
      .eq('user_id', userId),
    db
      .from('final_projects')
      .select('id, title, status, path_id, learning_paths(title)')
      .eq('user_id', userId),
    db.from('study_sessions').select('duration_seconds').eq('user_id', userId),
    db
      .from('posts')
      .select('id', { count: 'exact', head: true })
      .eq('author_id', userId)
      .eq('is_removed', false),
    db
      .from('custom_learning_roadmaps')
      .select('id, title, career_goal, progress_percent, completed_topic_keys')
      .eq('user_id', userId),
    db
      .from('portfolio_projects')
      .select('id, title, evaluation_status, ai_evaluation')
      .eq('user_id', userId),
    db
      .from('career_skill_assessments')
      .select('id, target_role, readiness_score, sufficient_evidence, skill_breakdown')
      .eq('user_id', userId)
      .order('created_at', { ascending: false }),
    db.from('earned_badges').select('badge_key').eq('user_id', userId),
    db.from('certificates').select('achievement_type, reference_id').eq('user_id', userId),
  ]);

  const recipientName = profileRes.data?.full_name || 'LYCANOR Member';
  const catalogTopicsDone = topicCountRes.count ?? 0;
  const customRoadmaps = (customRoadmapsRes.error ? [] : customRoadmapsRes.data ?? []) as {
    id: string;
    title: string;
    career_goal: string;
    progress_percent: number;
    completed_topic_keys: string[];
  }[];
  const customTopicsDone = customRoadmaps.reduce(
    (s, r) => s + (Array.isArray(r.completed_topic_keys) ? r.completed_topic_keys.length : 0),
    0
  );
  const completedTopics = catalogTopicsDone + customTopicsDone;
  const streakCount = scheduleRes.data?.streak_count ?? 0;

  const enrolments = (enrolRes.data ?? []) as unknown as {
    id: string;
    path_id: string;
    progress_percent: number;
    status: string;
    completed_at: string | null;
    learning_paths: { title: string; category: string } | null;
  }[];
  const completedEnrolments = enrolments.filter(
    (e) => e.progress_percent === 100 || e.status === 'completed'
  );
  const completedCustomRoadmaps = customRoadmaps.filter((r) => r.progress_percent === 100);
  const completedRoadmaps = completedEnrolments.length + completedCustomRoadmaps.length;

  const portfolioProjects = (portfolioRes.error ? [] : portfolioRes.data ?? []) as {
    id: string;
    title: string;
    evaluation_status: string;
    ai_evaluation: Record<string, unknown> | null;
  }[];
  const finalProjects = (finalProjRes.data ?? []) as unknown as {
    id: string;
    title: string;
    status: string;
    path_id: string;
    learning_paths: { title: string } | null;
  }[];
  const assignmentSubmissions = (assignSubRes.data ?? []) as { id: string; status: string }[];

  const submittedProjects =
    portfolioProjects.length + finalProjects.length + assignmentSubmissions.length;
  const approvedReviewsCount =
    finalProjects.filter((f) => f.status === 'approved').length +
    assignmentSubmissions.filter((s) => s.status === 'approved').length;

  const careerAssessments = (careerAssessRes.error ? [] : careerAssessRes.data ?? []) as {
    id: string;
    target_role: string;
    readiness_score: number | null;
    sufficient_evidence: boolean;
    skill_breakdown: { category?: string }[];
  }[];

  let demonstratedSkills = 0;
  let maxReadinessScore = 0;
  for (const a of careerAssessments) {
    if (a.readiness_score && a.readiness_score > maxReadinessScore) {
      maxReadinessScore = a.readiness_score;
    }
    const dem = (Array.isArray(a.skill_breakdown) ? a.skill_breakdown : []).filter(
      (s) => s.category === 'Demonstrated'
    ).length;
    if (dem > demonstratedSkills) demonstratedSkills = dem;
  }

  const totalStudyMinutes = Math.round(
    (sessionsRes.data ?? []).reduce((s, r) => s + (r.duration_seconds || 0), 0) / 60
  );
  const communityPosts = postsRes.count ?? 0;

  const metrics = {
    completedTopics,
    streakCount,
    completedRoadmaps,
    submittedProjects,
    demonstratedSkills,
    studyHours: Math.round((totalStudyMinutes / 60) * 10) / 10,
    communityPosts,
  };

  // Determine qualifying badges
  const qualified = new Set<string>();
  if (completedTopics >= 1) qualified.add('first_step');
  if (streakCount >= 3) qualified.add('consistent_learner');
  if (completedTopics >= 5) qualified.add('knowledge_explorer');
  if (completedRoadmaps >= 1) qualified.add('roadmap_champion');
  if (submittedProjects >= 1) qualified.add('first_project');
  if (portfolioProjects.length + finalProjects.length >= 2) qualified.add('project_builder');
  if (demonstratedSkills >= 1 || approvedReviewsCount >= 1) qualified.add('skill_demonstrator');
  if (communityPosts >= 2) qualified.add('active_contributor');
  if (totalStudyMinutes >= 300 || maxReadinessScore >= 70) qualified.add('learning_excellence');

  const existingKeys = new Set(
    ((existingBadgesRes.error ? [] : existingBadgesRes.data ?? []) as { badge_key: string }[]).map(
      (b) => b.badge_key
    )
  );
  const unionNonMilestone = new Set([...existingKeys, ...qualified]);
  unionNonMilestone.delete('milestone_achiever');
  if (unionNonMilestone.size >= 5) {
    qualified.add('milestone_achiever');
  }

  const newlyAwardedBadges: string[] = [];
  if (!existingBadgesRes.error) {
    for (const def of BADGE_CATALOG) {
      if (qualified.has(def.key) && !existingKeys.has(def.key)) {
        const { error: insErr } = await db.from('earned_badges').upsert(
          {
            user_id: userId,
            badge_key: def.key,
            title: def.title,
            category: def.category,
            description: def.description,
            requirement_label: def.requirementLabel,
            badge_color: def.color,
            metadata: { metrics },
          },
          { onConflict: 'user_id,badge_key' }
        );
        if (!insErr) {
          newlyAwardedBadges.push(def.title);
          await db.from('notifications').insert({
            user_id: userId,
            category: 'achievement',
            title: `Badge Unlocked: ${def.title}`,
            body: `${def.description} View your Achievements & Badges centre.`,
            link_url: '/achievements',
          });
        }
      }
    }
  }

  // Strictly issue certificates ONLY for verified completion/approval milestones
  const existingCertSet = new Set(
    (
      (existingCertsRes.error ? [] : existingCertsRes.data ?? []) as {
        achievement_type: string;
        reference_id: string | null;
      }[]
    ).map((c) => `${c.achievement_type}:${c.reference_id || ''}`)
  );

  const certsToIssue: {
    achievement_type:
      | 'roadmap_completion'
      | 'custom_roadmap_completion'
      | 'capstone_approved'
      | 'verified_skill_demonstration';
    reference_id: string;
    title: string;
    description: string;
  }[] = [];

  for (const enr of completedEnrolments) {
    const lpTitle = enr.learning_paths?.title || 'Structured Skill Roadmap';
    certsToIssue.push({
      achievement_type: 'roadmap_completion',
      reference_id: enr.id,
      title: `Certificate of Completion — ${lpTitle}`,
      description: `Successfully completed 100% of all required modules and learning topics in ${lpTitle} on LYCANOR.`,
    });
  }

  for (const cr of completedCustomRoadmaps) {
    certsToIssue.push({
      achievement_type: 'custom_roadmap_completion',
      reference_id: cr.id,
      title: `Certificate of Mastery — ${cr.career_goal} Roadmap`,
      description: `Completed all structured topics and exercises in the personalised ${cr.career_goal} roadmap (${cr.title}).`,
    });
  }

  for (const fp of finalProjects.filter((f) => f.status === 'approved')) {
    certsToIssue.push({
      achievement_type: 'capstone_approved',
      reference_id: fp.id,
      title: `Certificate of Practical Capstone Approval — ${fp.title}`,
      description: `Delivered and passed human review for the capstone project "${fp.title}"${
        fp.learning_paths?.title ? ` (${fp.learning_paths.title})` : ''
      }.`,
    });
  }

  for (const ca of careerAssessments) {
    const demCount = (Array.isArray(ca.skill_breakdown) ? ca.skill_breakdown : []).filter(
      (s) => s.category === 'Demonstrated'
    ).length;
    if (ca.sufficient_evidence && (ca.readiness_score ?? 0) >= 70 && demCount >= 3) {
      certsToIssue.push({
        achievement_type: 'verified_skill_demonstration',
        reference_id: ca.target_role.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        title: `Verified Project Skill Demonstration — ${ca.target_role}`,
        description: `Demonstrated practical proficiency across ${demCount} core competencies (${ca.readiness_score}% evidence-based readiness) for ${ca.target_role} through evaluated project work.`,
      });
    }
  }

  const newlyIssuedCertificates: string[] = [];
  if (!existingCertsRes.error) {
    for (const c of certsToIssue) {
      const key = `${c.achievement_type}:${c.reference_id}`;
      if (existingCertSet.has(key)) continue;

      const { error: certErr } = await db.from('certificates').insert({
        certificate_code: generateCertificateCode(),
        user_id: userId,
        recipient_name: recipientName,
        title: c.title,
        achievement_type: c.achievement_type,
        description: c.description,
        reference_id: c.reference_id,
        verification_status: 'valid',
      });
      if (!certErr) {
        existingCertSet.add(key);
        newlyIssuedCertificates.push(c.title);
        await db.from('notifications').insert({
          user_id: userId,
          category: 'achievement',
          title: `Certificate Issued: ${c.title}`,
          body: 'Your downloadable PDF certificate with unique verification ID is now ready.',
          link_url: '/achievements',
        });
      }
    }
  }

  return { newlyAwardedBadges, newlyIssuedCertificates, metrics };
}
