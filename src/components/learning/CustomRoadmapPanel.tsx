'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  ExternalLink,
  Layers,
  PlayCircle,
  Sparkles,
  Trash2,
  Video,
  Wrench,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import type { CustomRoadmapLevel } from '@/lib/learning/roadmap-types';

interface SavedCustomRoadmap {
  id: string;
  career_goal: string;
  slug: string;
  title: string;
  overview: string;
  proficiency_level: string;
  estimated_hours: number;
  learning_mode: 'guided' | 'balanced' | 'accelerated';
  levels: CustomRoadmapLevel[];
  completed_topic_keys: string[];
  last_topic_key: string | null;
  progress_percent: number;
  created_at: string;
  updated_at: string;
}

const PRESET_GOALS = [
  'AI Engineer',
  'Full-Stack Web Developer',
  'Data Scientist',
  'Machine Learning Engineer',
  'Cloud & DevOps Engineer',
  'Cybersecurity Analyst',
  'UI/UX Product Designer',
];

export function CustomRoadmapPanel({ aiConfigured }: { aiConfigured: boolean }) {
  const [roadmaps, setRoadmaps] = useState<SavedCustomRoadmap[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [migrationWarning, setMigrationWarning] = useState(false);

  const [careerGoal, setCareerGoal] = useState('AI Engineer');
  const [proficiencyLevel, setProficiencyLevel] = useState<
    'Complete Beginner' | 'Some Basics' | 'Intermediate' | 'Advancing'
  >('Complete Beginner');
  const [weeklyHours, setWeeklyHours] = useState(8);
  const [learningMode, setLearningMode] = useState<'guided' | 'balanced' | 'accelerated'>('balanced');
  const [focusNotes, setFocusNotes] = useState('');

  const [expandedTopics, setExpandedTopics] = useState<Record<string, boolean>>({});
  const [topicFilter, setTopicFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [statusMsg, setStatusMsg] = useState<{ tone: 'success' | 'error'; text: string } | null>(
    null
  );

  const loadRoadmaps = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/learning/roadmap-generator');
      if (res.ok) {
        const json = (await res.json()) as {
          roadmaps?: SavedCustomRoadmap[];
          migrationRequired?: boolean;
        };
        const list = json.roadmaps || [];
        setRoadmaps(list);
        setMigrationWarning(Boolean(json.migrationRequired));
        if (list[0] && !activeId) setActiveId(list[0].id);
      }
    } finally {
      setLoading(false);
    }
  }, [activeId]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) void loadRoadmaps();
    });
    return () => {
      active = false;
    };
  }, [loadRoadmaps]);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setGenerating(true);
    setStatusMsg(null);
    try {
      const res = await fetch('/api/learning/roadmap-generator', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          careerGoal,
          proficiencyLevel,
          weeklyHours,
          learningMode,
          focusNotes,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        error?: string;
        roadmap?: SavedCustomRoadmap;
      };
      if (!res.ok || !json.ok || !json.roadmap) {
        setStatusMsg({
          tone: 'error',
          text: json.error || 'Could not generate personalised roadmap.',
        });
        return;
      }
      setFocusNotes('');
      setRoadmaps((prev) => [json.roadmap!, ...prev]);
      setActiveId(json.roadmap.id);
      setStatusMsg({
        tone: 'success',
        text: `Generated structured ${json.roadmap.levels.length}-level roadmap for ${json.roadmap.career_goal}!`,
      });
    } catch {
      setStatusMsg({ tone: 'error', text: 'Network error while generating roadmap.' });
    } finally {
      setGenerating(false);
    }
  };

  const handleToggleTopic = async (roadmap: SavedCustomRoadmap, topicKey: string) => {
    const doneSet = new Set(roadmap.completed_topic_keys || []);
    const nextDone = !doneSet.has(topicKey);
    const res = await fetch('/api/learning/roadmap-generator', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'toggle_topic',
        roadmapId: roadmap.id,
        topicKey,
        completed: nextDone,
      }),
    });
    const json = (await res.json()) as {
      ok?: boolean;
      error?: string;
      completedTopicKeys?: string[];
      progressPercent?: number;
      recognition?: { newlyAwardedBadges?: string[]; newlyIssuedCertificates?: string[] } | null;
    };
    if (!res.ok || !json.ok) {
      setStatusMsg({ tone: 'error', text: json.error || 'Could not update topic completion.' });
      return;
    }

    setRoadmaps((prev) =>
      prev.map((r) =>
        r.id === roadmap.id
          ? {
              ...r,
              completed_topic_keys: json.completedTopicKeys ?? r.completed_topic_keys,
              progress_percent: json.progressPercent ?? r.progress_percent,
              last_topic_key: topicKey,
            }
          : r
      )
    );

    const unlocks = [
      ...(json.recognition?.newlyAwardedBadges ?? []),
      ...(json.recognition?.newlyIssuedCertificates ?? []),
    ];
    if (unlocks.length > 0) {
      setStatusMsg({
        tone: 'success',
        text: `Milestone unlocked: ${unlocks.join(', ')}! Check Achievements & Certificates.`,
      });
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/learning/roadmap-generator?id=${id}`, { method: 'DELETE' });
    if (res.ok) {
      setRoadmaps((prev) => {
        const next = prev.filter((r) => r.id !== id);
        if (activeId === id) setActiveId(next[0]?.id ?? null);
        return next;
      });
    }
  };

  const activeRoadmap = roadmaps.find((r) => r.id === activeId) ?? roadmaps[0] ?? null;

  const flatTopics = activeRoadmap
    ? activeRoadmap.levels.flatMap((lvl) =>
        lvl.topics.map((t) => ({
          lvlNumber: lvl.levelNumber,
          lvlTitle: lvl.levelTitle,
          topic: t,
          done: (activeRoadmap.completed_topic_keys || []).includes(t.key),
        }))
      )
    : [];

  const nextRecommended = flatTopics.find((t) => !t.done) ?? flatTopics[0] ?? null;

  return (
    <Card padding="lg" className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border-subtle pb-4">
        <div>
          <Badge tone="olive">AI Curriculum Architect</Badge>
          <h2 className="mt-1.5 flex items-center gap-2 text-xl font-bold text-dark">
            <Sparkles className="h-5 w-5 text-forest" aria-hidden="true" />
            Custom Career-Goal Roadmap Generator
          </h2>
          <p className="mt-1 text-xs text-grey">
            Select or enter any target career goal to build a beginner-to-advanced Level 1–6 topic
            roadmap with subtopics, study explanations, YouTube links, exercises, and progress tracking.
          </p>
        </div>
        {!aiConfigured && (
          <Badge tone="terracotta">AI_API_KEY required in .env.local</Badge>
        )}
      </div>

      {migrationWarning && (
        <Alert tone="warning" title="SQL Migration Needed for Saved Custom Roadmaps">
          Run <code>supabase/migrations/0005_core_features_upgrade.sql</code> in Supabase SQL Editor
          to persist custom AI roadmaps cleanly.
        </Alert>
      )}

      {statusMsg && <Alert tone={statusMsg.tone}>{statusMsg.text}</Alert>}

      <form onSubmit={handleGenerate} className="space-y-4 rounded-2xl bg-cream p-4">
        <div className="flex flex-wrap gap-1.5">
          {PRESET_GOALS.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setCareerGoal(g)}
              className={`rounded-full px-3 py-1 text-xs font-medium transition cursor-pointer ${
                careerGoal === g
                  ? 'bg-forest text-white'
                  : 'border border-border-subtle bg-surface text-dark hover:bg-sage/60'
              }`}
            >
              {g}
            </button>
          ))}
        </div>

        <div className="grid gap-3 sm:grid-cols-4">
          <div className="sm:col-span-2">
            <label htmlFor="cg-goal" className="block text-xs font-semibold text-dark">
              Target Career Goal or Skill
            </label>
            <input
              id="cg-goal"
              type="text"
              required
              minLength={2}
              value={careerGoal}
              onChange={(e) => setCareerGoal(e.target.value)}
              placeholder="e.g. AI Engineer, Data Scientist, Embedded Systems"
              className="mt-1 min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
            />
          </div>
          <div>
            <label htmlFor="cg-prof" className="block text-xs font-semibold text-dark">
              Current Level
            </label>
            <select
              id="cg-prof"
              value={proficiencyLevel}
              onChange={(e) => setProficiencyLevel(e.target.value as typeof proficiencyLevel)}
              className="mt-1 min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
            >
              <option value="Complete Beginner">Complete Beginner</option>
              <option value="Some Basics">Some Basics</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advancing">Advancing</option>
            </select>
          </div>
          <div>
            <label htmlFor="cg-hrs" className="block text-xs font-semibold text-dark">
              Hours / Week ({learningMode})
            </label>
            <div className="mt-1 flex gap-2">
              <input
                id="cg-hrs"
                type="number"
                min={1}
                max={60}
                value={weeklyHours}
                onChange={(e) => setWeeklyHours(Number(e.target.value) || 8)}
                className="min-h-11 w-20 rounded-xl border border-border-subtle bg-surface px-3 text-sm"
              />
              <select
                aria-label="Learning pace"
                value={learningMode}
                onChange={(e) => setLearningMode(e.target.value as typeof learningMode)}
                className="min-h-11 flex-1 rounded-xl border border-border-subtle bg-surface px-2.5 text-xs"
              >
                <option value="guided">Guided</option>
                <option value="balanced">Balanced</option>
                <option value="accelerated">Accelerated</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <input
            type="text"
            value={focusNotes}
            onChange={(e) => setFocusNotes(e.target.value)}
            placeholder="Optional focus (e.g. Python + Computer Vision, or transitioning from SQL)"
            aria-label="Optional learning focus notes"
            className="min-h-11 flex-1 rounded-xl border border-border-subtle bg-surface px-3 text-sm"
          />
          <Button type="submit" loading={generating} disabled={!aiConfigured}>
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            Generate Structured Roadmap
          </Button>
        </div>
      </form>

      {loading ? (
        <p className="text-xs text-grey">Loading your personalised roadmaps...</p>
      ) : roadmaps.length === 0 ? (
        <p className="rounded-xl border border-dashed border-border-subtle bg-cream/60 p-5 text-center text-xs text-grey">
          No custom AI career roadmaps saved yet. Pick a career goal above and click Generate Structured Roadmap, or browse the 24 curated roadmaps below.
        </p>
      ) : (
        <div className="space-y-5">
          {/* Saved custom roadmap selector tabs */}
          <div className="flex flex-wrap items-center gap-2">
            {roadmaps.map((r) => (
              <div
                key={r.id}
                className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                  activeRoadmap?.id === r.id
                    ? 'border-forest bg-forest text-white'
                    : 'border-border-subtle bg-cream text-dark hover:bg-sage/60'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setActiveId(r.id)}
                  className="cursor-pointer text-left"
                >
                  {r.career_goal} ({r.progress_percent}%)
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(r.id)}
                  aria-label={`Delete ${r.title}`}
                  className="opacity-75 hover:opacity-100 cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>

          {activeRoadmap && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-forest/25 bg-sage/35 p-4 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap gap-2">
                      <Badge tone="forest">{activeRoadmap.career_goal}</Badge>
                      <Badge tone="neutral">{activeRoadmap.estimated_hours}h total</Badge>
                      <Badge tone="olive">{activeRoadmap.progress_percent}% completed</Badge>
                    </div>
                    <h3 className="mt-2 text-lg font-bold text-dark">{activeRoadmap.title}</h3>
                    <p className="mt-1 text-xs text-grey">{activeRoadmap.overview}</p>
                  </div>
                </div>

                {nextRecommended && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-surface p-3 border border-border-subtle text-xs">
                    <div>
                      <span className="font-bold text-forest">
                        {(activeRoadmap.completed_topic_keys || []).length > 0
                          ? 'Resume Next Topic: '
                          : 'Start Here: '}
                      </span>
                      <span className="font-semibold text-dark">
                        Level {nextRecommended.lvlNumber} · {nextRecommended.topic.title}
                      </span>
                    </div>
                    <Button
                      size="sm"
                      onClick={() => {
                        const k = `${activeRoadmap.id}:${nextRecommended.topic.key}`;
                        setExpandedTopics((prev) => ({ ...prev, [k]: true }));
                        document.getElementById(`custom-${k}`)?.scrollIntoView({
                          behavior: 'smooth',
                          block: 'center',
                        });
                      }}
                    >
                      <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" />
                      Study Next Topic
                    </Button>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-grey">
                    Completed: {(activeRoadmap.completed_topic_keys || []).length} / {flatTopics.length} topics
                  </span>
                  <div className="flex gap-1">
                    {(['all', 'pending', 'completed'] as const).map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setTopicFilter(f)}
                        className={`rounded-lg px-2.5 py-1 capitalize cursor-pointer ${
                          topicFilter === f ? 'bg-forest text-white' : 'bg-surface text-grey'
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Levels & Topics */}
              <div className="space-y-4">
                {activeRoadmap.levels.map((lvl) => {
                  const visibleTopics = lvl.topics.filter((t) => {
                    const done = (activeRoadmap.completed_topic_keys || []).includes(t.key);
                    if (topicFilter === 'completed') return done;
                    if (topicFilter === 'pending') return !done;
                    return true;
                  });
                  if (visibleTopics.length === 0) return null;

                  return (
                    <div
                      key={lvl.levelNumber}
                      className="rounded-2xl border border-border-subtle bg-cream p-4 space-y-3"
                    >
                      <div className="border-b border-border-subtle pb-2.5">
                        <div className="flex items-center gap-2">
                          <Layers className="h-4 w-4 text-forest" aria-hidden="true" />
                          <span className="text-xs font-bold uppercase text-forest">
                            LEVEL {lvl.levelNumber}
                          </span>
                        </div>
                        <h4 className="text-base font-bold text-dark">{lvl.levelTitle}</h4>
                        <p className="text-xs text-grey">{lvl.levelGoal}</p>
                      </div>

                      <div className="space-y-2.5">
                        {visibleTopics.map((topic) => {
                          const done = (activeRoadmap.completed_topic_keys || []).includes(topic.key);
                          const expandKey = `${activeRoadmap.id}:${topic.key}`;
                          const isOpen =
                            expandedTopics[expandKey] ??
                            nextRecommended?.topic.key === topic.key;

                          return (
                            <div
                              id={`custom-${expandKey}`}
                              key={topic.key}
                              className={`rounded-xl border p-3.5 transition ${
                                done
                                  ? 'border-[#09090B]/35 bg-[#FAFAFA] dark:border-white/30 dark:bg-[#18181B]'
                                  : 'border-border-subtle bg-surface'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex items-start gap-2.5 flex-1 min-w-0">
                                  <input
                                    type="checkbox"
                                    checked={done}
                                    onChange={() => void handleToggleTopic(activeRoadmap, topic.key)}
                                    aria-label={`Mark ${topic.title} completed`}
                                    className="mt-1 h-4 w-4 accent-forest cursor-pointer shrink-0"
                                  />
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setExpandedTopics((prev) => ({
                                        ...prev,
                                        [expandKey]: !prev[expandKey],
                                      }))
                                    }
                                    className="flex-1 text-left cursor-pointer"
                                  >
                                    <div className="flex items-center gap-1.5">
                                      {isOpen ? (
                                        <ChevronDown className="h-4 w-4 text-forest shrink-0" aria-hidden="true" />
                                      ) : (
                                        <ChevronRight className="h-4 w-4 text-grey shrink-0" aria-hidden="true" />
                                      )}
                                      <span className="text-sm font-semibold text-dark">
                                        {topic.title}
                                      </span>
                                    </div>
                                  </button>
                                </div>
                                <div className="flex items-center gap-1.5 shrink-0">
                                  {done && (
                                    <Badge tone="success">
                                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" /> Done
                                    </Badge>
                                  )}
                                  <Badge tone="neutral">
                                    <Clock className="h-3 w-3" aria-hidden="true" />{' '}
                                    {topic.estimatedMinutes}m
                                  </Badge>
                                </div>
                              </div>

                              {isOpen && (
                                <div className="mt-3 space-y-3 border-t border-border-subtle/70 pt-3 pl-6 text-xs">
                                  <p className="text-dark leading-relaxed">
                                    <strong className="text-forest">Topic Study Guide: </strong>
                                    {topic.explanation}
                                  </p>

                                  <div className="grid gap-3 sm:grid-cols-2">
                                    <div className="rounded-lg bg-cream p-3">
                                      <p className="font-semibold text-dark">Subtopics</p>
                                      <ul className="mt-1 list-disc pl-4 text-grey space-y-0.5">
                                        {topic.subtopics.map((s) => (
                                          <li key={s}>{s}</li>
                                        ))}
                                      </ul>
                                    </div>
                                    <div className="rounded-lg bg-cream p-3">
                                      <p className="font-semibold text-dark">Learning Objectives</p>
                                      <ul className="mt-1 list-disc pl-4 text-grey space-y-0.5">
                                        {topic.learningObjectives.map((o) => (
                                          <li key={o}>{o}</li>
                                        ))}
                                      </ul>
                                    </div>
                                  </div>

                                  <div className="space-y-1">
                                    <p className="font-semibold text-dark">Practical Exercises:</p>
                                    <ul className="list-disc pl-4 text-grey space-y-0.5">
                                      {topic.practicalExercises.map((ex) => (
                                        <li key={ex}>{ex}</li>
                                      ))}
                                    </ul>
                                    <p className="pt-1 flex items-start gap-1">
                                      <Wrench className="mt-0.5 h-3.5 w-3.5 text-dark shrink-0" aria-hidden="true" />
                                      <span>
                                        <strong className="text-dark">Mini-Project: </strong>
                                        <span className="text-grey">{topic.miniProjectSuggestion}</span>
                                      </span>
                                    </p>
                                  </div>

                                  <div className="flex flex-wrap gap-2">
                                    {topic.youtubeLinks.map((yt) => (
                                      <a
                                        key={yt.title}
                                        href={yt.url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-1 rounded-lg border border-border-subtle bg-sage px-2.5 py-1 font-medium text-dark hover:bg-sage/75"
                                      >
                                        <Video className="h-3.5 w-3.5" aria-hidden="true" />
                                        {yt.title}
                                      </a>
                                    ))}
                                    {topic.recommendedResources.map((r) => (
                                      <a
                                        key={r.url + r.title}
                                        href={r.url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-1 rounded-lg border border-border-subtle bg-cream px-2.5 py-1 font-medium text-forest hover:bg-sage/60"
                                      >
                                        {r.title}
                                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                                      </a>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}
