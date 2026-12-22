'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  BellRing,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Compass,
  ExternalLink,
  Flag,
  Layers,
  PlayCircle,
  Video,
  Wrench,
} from 'lucide-react';
import type { LearningPathCatalogItem } from '@/data/learning-catalog';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { Modal } from '@/components/ui/Modal';

export function RoadmapDetailClient({
  path,
  dbPathId,
  topicIdByTitle,
  authenticated,
  initialEnrolment,
  initialCompletedTopicIds,
}: {
  path: LearningPathCatalogItem;
  dbPathId: string | null;
  topicIdByTitle: Record<string, string>;
  authenticated: boolean;
  initialEnrolment: {
    id: string;
    learning_mode: 'guided' | 'balanced' | 'accelerated';
    progress_percent: number;
    recommended_start_module_index: number;
  } | null;
  initialCompletedTopicIds: string[];
}) {
  const [enrolment, setEnrolment] = useState(initialEnrolment);
  const [completedIds, setCompletedIds] = useState<string[]>(initialCompletedTopicIds);
  const [topicFilter, setTopicFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [expandedTopics, setExpandedTopics] = useState<Record<string, boolean>>({});
  const [assessOpen, setAssessOpen] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ tone: 'success' | 'error'; text: string } | null>(
    null
  );

  // Initial learner assessment fields
  const [existingKnowledge, setExistingKnowledge] = useState('');
  const [previousExperience, setPreviousExperience] = useState('');
  const [learningObjectives, setLearningObjectives] = useState('');
  const [proficiency, setProficiency] = useState<
    'Complete Beginner' | 'Some Basics' | 'Intermediate' | 'Advancing'
  >('Complete Beginner');
  const [hoursPerWeek, setHoursPerWeek] = useState(6);
  const [preferredLanguage, setPreferredLanguage] = useState('English');
  const [targetWeeks, setTargetWeeks] = useState(8);
  const [learningMode, setLearningMode] = useState<'guided' | 'balanced' | 'accelerated'>(
    initialEnrolment?.learning_mode || 'balanced'
  );
  const [submitting, setSubmitting] = useState(false);

  const handleEnrolSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setStatusMsg(null);
    try {
      const res = await fetch('/api/learning/enrol', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pathSlug: path.slug,
          existingKnowledge,
          previousExperience,
          learningObjectives,
          currentProficiency: proficiency,
          availableStudyHoursPerWeek: hoursPerWeek,
          preferredLanguage,
          targetCompletionWeeks: targetWeeks,
          learningMode,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        error?: string;
        enrolment?: typeof enrolment;
      };
      if (!res.ok || !json.ok || !json.enrolment) {
        setStatusMsg({ tone: 'error', text: json.error || 'Could not enrol in roadmap.' });
        return;
      }
      setEnrolment(json.enrolment);
      setAssessOpen(false);
      setStatusMsg({
        tone: 'success',
        text: `Personalised roadmap activated in ${learningMode} mode. Recommended starting point: Module ${
          (json.enrolment.recommended_start_module_index || 0) + 1
        }.`,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleModeSwitch = async (nextMode: 'guided' | 'balanced' | 'accelerated') => {
    setLearningMode(nextMode);
    if (!enrolment) return;
    const res = await fetch('/api/learning/enrol', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ enrolmentId: enrolment.id, learningMode: nextMode }),
    });
    if (res.ok) {
      setEnrolment({ ...enrolment, learning_mode: nextMode });
      setStatusMsg({
        tone: 'success',
        text: `Learning pace switched to ${
          nextMode === 'guided'
            ? 'Guided (Slow-paced / Step-by-step)'
            : nextMode === 'balanced'
            ? 'Balanced (Moderate-paced)'
            : 'Accelerated (Fast-track)'
        } mode.`,
      });
    }
  };

  const paceSpec = useMemo(() => {
    const map = {
      guided: {
        label: 'Guided (Step-by-step · Slow-paced)',
        dailyMinutes: 45,
        hoursMultiplier: 1.25,
        guidance: 'Extra revision checkpoints, gentle daily blocks, and deeper walkthroughs.',
      },
      balanced: {
        label: 'Balanced (Moderate-paced)',
        dailyMinutes: 90,
        hoursMultiplier: 1.0,
        guidance: 'Steady blend of theory, guided practice, and weekly mini-builds.',
      },
      accelerated: {
        label: 'Accelerated (Fast-track · Intensive)',
        dailyMinutes: 150,
        hoursMultiplier: 0.85,
        guidance: 'Compact daily sprints focused on independent problem-solving.',
      },
    } as const;
    const cfg = map[learningMode];
    const progressPct = enrolment?.progress_percent ?? 0;
    const totalPaceHours = Math.round(path.estimatedHours * cfg.hoursMultiplier);
    const remainingHours = Math.max(
      0,
      Math.round(totalPaceHours * (1 - progressPct / 100) * 10) / 10
    );
    const dailyHours = cfg.dailyMinutes / 60;
    const daysToComplete = Math.max(1, Math.ceil(remainingHours / dailyHours));
    const weeksToComplete = Math.max(1, Math.ceil(daysToComplete / 5));

    return {
      ...cfg,
      dailyHours,
      totalPaceHours,
      remainingHours,
      daysToComplete,
      weeksToComplete,
    };
  }, [enrolment?.progress_percent, learningMode, path.estimatedHours]);

  const handleSyncDailyTarget = async () => {
    const res = await fetch('/api/learning/sessions', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        dailyTargetMinutes: paceSpec.dailyMinutes,
        preferredDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
        reminderTime: '19:00',
        learningReminders: true,
      }),
    });
    if (res.ok) {
      window.dispatchEvent(new Event('lycanor:schedule-updated'));
      setStatusMsg({
        tone: 'success',
        text: `Daily study target synced to ${paceSpec.dailyMinutes} mins/day (${paceSpec.dailyHours} hrs/day) with 19:00 alarm reminder.`,
      });
    }
  };

  const toggleTopicComplete = async (topicTitle: string) => {
    if (!enrolment || !dbPathId) return;
    const topicId = topicIdByTitle[topicTitle];
    if (!topicId) return;

    const currentlyDone = completedIds.includes(topicId);
    const res = await fetch('/api/learning/progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        enrolmentId: enrolment.id,
        pathId: dbPathId,
        topicId,
        completed: !currentlyDone,
      }),
    });
    const json = (await res.json()) as {
      ok?: boolean;
      progressPercent?: number;
      recognition?: {
        newlyAwardedBadges?: string[];
        newlyIssuedCertificates?: string[];
      } | null;
    };
    if (res.ok && json.ok) {
      setCompletedIds((prev) =>
        currentlyDone ? prev.filter((id) => id !== topicId) : [...prev, topicId]
      );
      setEnrolment({ ...enrolment, progress_percent: json.progressPercent ?? enrolment.progress_percent });
      const unlocks = [
        ...(json.recognition?.newlyAwardedBadges ?? []),
        ...(json.recognition?.newlyIssuedCertificates ?? []),
      ];
      if (unlocks.length > 0) {
        setStatusMsg({
          tone: 'success',
          text: `Topic completed! New milestone unlocked: ${unlocks.join(', ')}. View Achievements & Certificates.`,
        });
      }
    }
  };

  const orderedTopics = useMemo(
    () =>
      path.modules.flatMap((mod, mIdx) =>
        mod.topics.map((topic, tIdx) => {
          const dbId = topicIdByTitle[topic.title];
          const done = dbId ? completedIds.includes(dbId) : false;
          return {
            topic,
            moduleIndex: mIdx,
            topicIndex: tIdx,
            moduleTitle: mod.title,
            dbId,
            done,
          };
        })
      ),
    [completedIds, path.modules, topicIdByTitle]
  );

  const nextRecommended = useMemo(
    () => orderedTopics.find((item) => !item.done) ?? orderedTopics[0] ?? null,
    [orderedTopics]
  );

  const completedCount = orderedTopics.filter((t) => t.done).length;
  const totalTopicsCount = orderedTopics.length;

  const toggleTopicOpen = (topicId: string) => {
    setExpandedTopics((prev) => ({ ...prev, [topicId]: !prev[topicId] }));
  };

  const jumpToTopic = (topicId: string) => {
    setExpandedTopics((prev) => ({ ...prev, [topicId]: true }));
    const el = document.getElementById(`topic-${topicId}`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <div className="space-y-8">
      <div>
        <Link
          href="/learning"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-forest hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to all roadmaps
        </Link>

        <div className="mt-4 flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <div className="flex flex-wrap gap-2">
              <Badge tone="olive">{path.category}</Badge>
              <Badge tone="neutral">{path.estimatedHours} hours estimated</Badge>
              <Badge tone="terracotta">{path.difficulty}</Badge>
            </div>
            <h1 className="mt-2 text-3xl font-bold text-dark">{path.title}</h1>
            <p className="mt-2 max-w-3xl text-sm text-grey">{path.introduction}</p>
          </div>

          <div className="shrink-0">
            {authenticated ? (
              enrolment ? (
                <div className="rounded-2xl border border-border-subtle bg-surface p-4 text-right">
                  <p className="text-xs font-semibold uppercase text-olive">Enrolled</p>
                  <p className="text-2xl font-bold text-forest">{enrolment.progress_percent}%</p>
                  <button
                    type="button"
                    onClick={() => setAssessOpen(true)}
                    className="mt-1 text-xs font-medium text-grey underline cursor-pointer"
                  >
                    Retake initial assessment
                  </button>
                </div>
              ) : (
                <Button size="lg" onClick={() => setAssessOpen(true)}>
                  <Compass className="h-4 w-4" aria-hidden="true" />
                  Start Personalised Assessment
                </Button>
              )
            ) : (
              <Link
                href="/auth/login"
                className="inline-flex min-h-11 items-center rounded-xl bg-forest px-5 text-sm font-medium text-white"
              >
                Sign in to track progress
              </Link>
            )}
          </div>
        </div>
      </div>

      {statusMsg && <Alert tone={statusMsg.tone}>{statusMsg.text}</Alert>}

      {/* Prerequisites & Adaptable Pace Selector */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <h2 className="text-base font-semibold text-dark">Learning Prerequisites</h2>
          <ul className="mt-3 space-y-1.5 text-sm text-grey">
            {path.prerequisites.map((pre) => (
              <li key={pre} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-olive" aria-hidden="true" />
                <span>{pre}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-dark">Adaptable Learning Pace</h2>
            <span className="text-xs text-grey">Switch anytime · no permanent labels</span>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              {
                id: 'guided' as const,
                label: 'Guided',
                sub: 'Gentle / Slow-paced',
                desc: '45 mins/day · Extra explanations, smaller chunks & revision.',
              },
              {
                id: 'balanced' as const,
                label: 'Balanced',
                sub: 'Moderate-paced',
                desc: '1.5 hrs/day · Steady mix of theory & practical exercises.',
              },
              {
                id: 'accelerated' as const,
                label: 'Accelerated',
                sub: 'Fast-track',
                desc: '2.5 hrs/day · Intensive daily sprints on mastery.',
              },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => handleModeSwitch(m.id)}
                aria-pressed={learningMode === m.id}
                className={`rounded-xl border p-3 text-left transition cursor-pointer ${
                  learningMode === m.id
                    ? 'border-forest bg-sage/60'
                    : 'border-border-subtle bg-cream hover:bg-sage/30'
                }`}
              >
                <p className="text-sm font-semibold text-dark">{m.label}</p>
                <p className="text-[11px] font-semibold text-forest">{m.sub}</p>
                <p className="mt-1 text-xs text-grey">{m.desc}</p>
              </button>
            ))}
          </div>

          {/* Dynamic Daily Time & Completion Projection */}
          <div className="rounded-xl border border-border-subtle bg-cream p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-1 text-xs">
                <p className="flex items-center gap-1.5 font-bold text-dark">
                  <Clock className="h-4 w-4 text-forest" aria-hidden="true" />
                  Daily Study Commitment: {paceSpec.dailyHours} hrs/day ({paceSpec.dailyMinutes}{' '}
                  mins/day)
                </p>
                <p className="text-grey">
                  Remaining: <strong className="text-dark">{paceSpec.remainingHours} hrs</strong> ·
                  Est. completion:{' '}
                  <strong className="text-dark">
                    {paceSpec.daysToComplete} study days (~{paceSpec.weeksToComplete} weeks)
                  </strong>
                </p>
                <p className="text-[11px] text-olive">{paceSpec.guidance}</p>
              </div>
              {authenticated && (
                <Button size="sm" variant="outline" onClick={handleSyncDailyTarget}>
                  <BellRing className="h-3.5 w-3.5" aria-hidden="true" />
                  Sync Daily Target &amp; Alarm
                </Button>
              )}
            </div>
          </div>
        </Card>
      </div>

      {/* Next Recommended Topic / Resume Progress */}
      {nextRecommended && (
        <Card className="border-forest/30 bg-sage/35">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="forest">
                  {completedCount > 0 ? 'Resume Where You Stopped' : 'Next Recommended Topic'}
                </Badge>
                <span className="text-xs font-semibold text-grey">
                  {completedCount} / {totalTopicsCount} topics completed
                </span>
              </div>
              <p className="text-base font-bold text-dark">
                {nextRecommended.moduleIndex + 1}.{nextRecommended.topicIndex + 1}{' '}
                {nextRecommended.topic.title}
              </p>
              <p className="text-xs text-grey">
                {nextRecommended.moduleTitle} · Est. {nextRecommended.topic.estimatedMinutes} mins
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Button size="sm" onClick={() => jumpToTopic(nextRecommended.topic.id)}>
                <PlayCircle className="h-4 w-4" aria-hidden="true" />
                Open Topic &amp; Study
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Detailed Syllabus & Module Breakdown */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-xl font-bold text-dark">
            <Layers className="h-5 w-5 text-forest" aria-hidden="true" />
            Detailed Syllabus &amp; Topic-by-Topic Sequence
          </h2>
          <div className="flex gap-1.5 rounded-xl border border-border-subtle bg-surface p-1">
            {(['all', 'pending', 'completed'] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setTopicFilter(f)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize cursor-pointer ${
                  topicFilter === f ? 'bg-forest text-white' : 'text-grey hover:text-dark'
                }`}
              >
                {f} ({f === 'all' ? totalTopicsCount : f === 'completed' ? completedCount : totalTopicsCount - completedCount})
              </button>
            ))}
          </div>
        </div>

        {path.modules.map((mod, mIdx) => (
          <Card key={mod.id} padding="lg" className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2 border-b border-border-subtle pb-4">
              <div>
                <Badge tone="forest">Module {mIdx + 1}</Badge>
                <h3 className="mt-2 text-xl font-semibold text-dark">{mod.title}</h3>
                <p className="mt-1 text-sm text-grey">{mod.description}</p>
              </div>
              {enrolment?.recommended_start_module_index === mIdx && (
                <Badge tone="terracotta">Recommended Starting Point</Badge>
              )}
            </div>

            <div className="grid gap-4 rounded-xl bg-sage/40 p-4 sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-olive">
                  Learning Objectives
                </p>
                <ul className="mt-1.5 list-disc pl-4 text-xs text-dark space-y-1">
                  {mod.learningObjectives.map((obj) => (
                    <li key={obj}>{obj}</li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-forest">
                  Depth of Knowledge Required
                </p>
                <p className="mt-1.5 text-xs text-dark">{mod.depthNotes}</p>
              </div>
            </div>

            {/* Topics */}
            <div className="space-y-3">
              {mod.topics
                .filter((topic) => {
                  const realTopicId = topicIdByTitle[topic.title];
                  const isDone = realTopicId ? completedIds.includes(realTopicId) : false;
                  if (topicFilter === 'completed') return isDone;
                  if (topicFilter === 'pending') return !isDone;
                  return true;
                })
                .map((topic, tIdx) => {
                const realTopicId = topicIdByTitle[topic.title];
                const isDone = realTopicId ? completedIds.includes(realTopicId) : false;
                const isOpen =
                  expandedTopics[topic.id] ?? nextRecommended?.topic.id === topic.id;

                return (
                  <div
                    id={`topic-${topic.id}`}
                    key={topic.id}
                    className={`rounded-xl border p-4 space-y-3 transition-colors ${
                      isDone
                        ? 'border-[#09090B]/35 bg-[#FAFAFA] dark:border-white/30 dark:bg-[#18181B]'
                        : 'border-border-subtle bg-cream'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0 flex-1">
                        {enrolment && realTopicId && (
                          <input
                            type="checkbox"
                            checked={isDone}
                            onChange={() => toggleTopicComplete(topic.title)}
                            aria-label={`Mark ${topic.title} completed`}
                            className="mt-1 h-5 w-5 accent-forest cursor-pointer shrink-0"
                          />
                        )}
                        <button
                          type="button"
                          onClick={() => toggleTopicOpen(topic.id)}
                          aria-expanded={isOpen}
                          className="min-w-0 flex-1 text-left cursor-pointer"
                        >
                          <div className="flex items-center gap-2">
                            {isOpen ? (
                              <ChevronDown className="h-4 w-4 shrink-0 text-forest" aria-hidden="true" />
                            ) : (
                              <ChevronRight className="h-4 w-4 shrink-0 text-grey" aria-hidden="true" />
                            )}
                            <p className="text-sm font-semibold text-dark">
                              {mIdx + 1}.{tIdx + 1} {topic.title}
                            </p>
                          </div>
                          <p className="mt-0.5 pl-6 text-xs text-grey">{topic.summary}</p>
                        </button>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {isDone && <Badge tone="success">Completed</Badge>}
                        <Badge tone="neutral">{topic.estimatedMinutes} min</Badge>
                      </div>
                    </div>

                    {isOpen && (
                      <div className="space-y-3 border-t border-border-subtle/70 pt-3 pl-2 sm:pl-6">
                        <p className="text-xs leading-relaxed text-dark">
                          <strong className="text-forest">What you will learn: </strong>
                          {topic.explanation}
                        </p>

                        <div className="grid gap-3 sm:grid-cols-2 text-xs">
                          <div className="rounded-lg bg-surface p-3 border border-border-subtle">
                            <p className="font-semibold text-dark">Subtopics Covered</p>
                            <ul className="mt-1.5 list-disc pl-4 text-grey space-y-0.5">
                              {topic.subtopics.map((sub) => (
                                <li key={sub}>{sub}</li>
                              ))}
                            </ul>
                          </div>
                          <div className="rounded-lg bg-surface p-3 border border-border-subtle space-y-2">
                            <div>
                              <p className="font-semibold text-dark">Learning Objectives</p>
                              <ul className="mt-1 list-disc pl-4 text-grey space-y-0.5">
                                {topic.learningObjectives.map((obj) => (
                                  <li key={obj}>{obj}</li>
                                ))}
                              </ul>
                            </div>
                            <p>
                              <strong className="text-dark">Depth Target: </strong>
                              <span className="text-grey">{topic.depthLevel}</span>
                            </p>
                          </div>
                        </div>

                        <div className="grid gap-3 sm:grid-cols-2 text-xs">
                          <div>
                            <p className="font-semibold text-dark">Study Methods:</p>
                            <ul className="mt-1 list-disc pl-4 text-grey space-y-0.5">
                              {topic.studyMethods.map((sm) => (
                                <li key={sm}>{sm}</li>
                              ))}
                            </ul>
                          </div>
                          <div className="space-y-1.5">
                            <p>
                              <strong className="text-dark">Practical Example: </strong>
                              <span className="text-grey">{topic.practicalExamples}</span>
                            </p>
                            <p>
                              <strong className="text-dark">Practice Exercise: </strong>
                              <span className="text-grey">{topic.practiceExercises}</span>
                            </p>
                            <p className="flex items-start gap-1">
                              <Wrench className="mt-0.5 h-3.5 w-3.5 shrink-0 text-dark" aria-hidden="true" />
                              <span>
                                <strong className="text-dark">Mini-Project: </strong>
                                <span className="text-grey">{topic.miniProjectSuggestion}</span>
                              </span>
                            </p>
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-2 pt-1">
                          {topic.youtubeLinks.map((yt) => (
                            <a
                              key={yt.title}
                              href={yt.url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 rounded-lg border border-border-subtle bg-sage px-2.5 py-1 text-xs font-medium text-dark hover:bg-sage/75"
                            >
                              <Video className="h-3.5 w-3.5" aria-hidden="true" />
                              {yt.title} ({yt.channel})
                            </a>
                          ))}
                          {topic.resources
                            .filter((r) => r.type !== 'video')
                            .map((res) =>
                              res.url.startsWith('http') ? (
                                <a
                                  key={res.title}
                                  href={res.url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 rounded-lg border border-border-subtle bg-surface px-2.5 py-1 text-xs font-medium text-forest hover:bg-sage/50"
                                >
                                  {res.title}
                                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                                </a>
                              ) : (
                                <Link
                                  key={res.title}
                                  href={res.url}
                                  className="inline-flex items-center gap-1 rounded-lg border border-border-subtle bg-surface px-2.5 py-1 text-xs font-medium text-olive hover:bg-sage/50"
                                >
                                  <BookOpen className="h-3 w-3" aria-hidden="true" />
                                  {res.title}
                                </Link>
                              )
                            )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Stage-wise practical assignment */}
            <div className="flex flex-col justify-between gap-3 rounded-xl border border-olive/30 bg-olive/8 p-4 sm:flex-row sm:items-center">
              <div>
                <p className="text-xs font-semibold uppercase text-olive">
                  Module {mIdx + 1} Practical Assignment
                </p>
                <p className="text-sm font-semibold text-dark">{mod.assignmentTitle}</p>
                <p className="mt-0.5 text-xs text-grey">{mod.assignmentInstructions}</p>
              </div>
              <Link
                href="/assessments"
                className="inline-flex min-h-10 shrink-0 items-center rounded-xl bg-forest px-4 text-xs font-medium text-white"
              >
                Submit Assignment
              </Link>
            </div>
          </Card>
        ))}
      </section>

      {/* Mini-projects & Final Project */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <h2 className="text-base font-semibold text-dark">Mini-Projects Included</h2>
          <ul className="mt-3 space-y-2 text-sm text-dark">
            {path.miniProjects.map((mp) => (
              <li key={mp} className="rounded-xl bg-cream p-3 border border-border-subtle">
                {mp}
              </li>
            ))}
          </ul>
        </Card>

        <Card muted>
          <div className="flex items-center gap-2 text-forest">
            <Flag className="h-5 w-5" aria-hidden="true" />
            <h2 className="text-base font-semibold text-dark">
              Final Capstone Project: {path.finalProjectBrief.title}
            </h2>
          </div>
          <p className="mt-2 text-sm text-grey">{path.finalProjectBrief.description}</p>
          <ul className="mt-3 list-disc pl-5 text-xs text-dark space-y-1">
            {path.finalProjectBrief.deliverables.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
          <div className="mt-4">
            <Link
              href="/assessments#final-project"
              className="inline-flex min-h-10 items-center rounded-xl bg-forest px-4 text-xs font-medium text-white"
            >
              Submit Final Project
            </Link>
          </div>
        </Card>
      </div>

      {/* Initial Learner Assessment Modal */}
      <Modal
        open={assessOpen}
        onClose={() => setAssessOpen(false)}
        title="Initial Learner Assessment"
        description="Answer these questions so LYCANOR can recommend your starting module and pace."
        maxWidthClass="max-w-2xl"
      >
        <form onSubmit={handleEnrolSubmit} className="space-y-4">
          <div>
            <label htmlFor="init-prof" className="block text-sm font-medium text-dark">
              Current proficiency in {path.category}
            </label>
            <select
              id="init-prof"
              value={proficiency}
              onChange={(e) =>
                setProficiency(
                  e.target.value as
                    | 'Complete Beginner'
                    | 'Some Basics'
                    | 'Intermediate'
                    | 'Advancing'
                )
              }
              className="mt-1 min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
            >
              <option value="Complete Beginner">Complete Beginner (starting from zero)</option>
              <option value="Some Basics">Some Basics (watched tutorials / brief exposure)</option>
              <option value="Intermediate">Intermediate (built small projects)</option>
              <option value="Advancing">Advancing (looking for deep verification)</option>
            </select>
          </div>

          <div>
            <label htmlFor="init-know" className="block text-sm font-medium text-dark">
              Existing knowledge
            </label>
            <textarea
              id="init-know"
              rows={2}
              value={existingKnowledge}
              onChange={(e) => setExistingKnowledge(e.target.value)}
              placeholder="Concepts or coursework you already know..."
              className="mt-1 w-full rounded-xl border border-border-subtle bg-surface p-3 text-sm"
            />
          </div>

          <div>
            <label htmlFor="init-exp" className="block text-sm font-medium text-dark">
              Previous practical experience
            </label>
            <input
              id="init-exp"
              type="text"
              value={previousExperience}
              onChange={(e) => setPreviousExperience(e.target.value)}
              placeholder="Any mini-projects, labs, or tools used before..."
              className="mt-1 min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
            />
          </div>

          <div>
            <label htmlFor="init-obj" className="block text-sm font-medium text-dark">
              Learning objectives
            </label>
            <input
              id="init-obj"
              type="text"
              value={learningObjectives}
              onChange={(e) => setLearningObjectives(e.target.value)}
              placeholder="e.g. Build production portfolio projects and qualify for real client work"
              className="mt-1 min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="init-hrs" className="block text-xs font-medium text-dark">
                Available hours / week
              </label>
              <input
                id="init-hrs"
                type="number"
                min={1}
                max={60}
                value={hoursPerWeek}
                onChange={(e) => setHoursPerWeek(Number(e.target.value) || 6)}
                className="mt-1 min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="init-wks" className="block text-xs font-medium text-dark">
                Target completion (weeks)
              </label>
              <input
                id="init-wks"
                type="number"
                min={1}
                max={52}
                value={targetWeeks}
                onChange={(e) => setTargetWeeks(Number(e.target.value) || 8)}
                className="mt-1 min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
              />
            </div>
            <div>
              <label htmlFor="init-lang" className="block text-xs font-medium text-dark">
                Preferred language
              </label>
              <input
                id="init-lang"
                type="text"
                value={preferredLanguage}
                onChange={(e) => setPreferredLanguage(e.target.value)}
                className="mt-1 min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
              />
            </div>
          </div>

          <div>
            <label htmlFor="init-mode" className="block text-sm font-medium text-dark">
              Starting learning mode
            </label>
            <select
              id="init-mode"
              value={learningMode}
              onChange={(e) =>
                setLearningMode(e.target.value as 'guided' | 'balanced' | 'accelerated')
              }
              className="mt-1 min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
            >
              <option value="guided">Guided</option>
              <option value="balanced">Balanced</option>
              <option value="accelerated">Accelerated</option>
            </select>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setAssessOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              Generate My Roadmap
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
