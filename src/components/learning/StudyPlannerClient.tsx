'use client';

import React, { useEffect, useState } from 'react';
import {
  AlarmClock,
  BellRing,
  Calendar,
  Flame,
  Pause,
  Play,
  RotateCcw,
  Square,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { playGentleAlarmChime } from '@/components/learning/StudyReminderWatcher';

interface StudySessionRow {
  id: string;
  started_at: string;
  duration_seconds: number;
  notes: string | null;
  learning_paths: { title: string } | null;
}

export function StudyPlannerClient() {
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const [paused, setPaused] = useState(false);
  const [sessionNotes, setSessionNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const [dailyTarget, setDailyTarget] = useState(60);
  const [reminderTime, setReminderTime] = useState('19:00');
  const [learningReminders, setLearningReminders] = useState(true);
  const [preferredDays, setPreferredDays] = useState<string[]>([
    'Mon',
    'Tue',
    'Wed',
    'Thu',
    'Fri',
  ]);
  const [streakCount, setStreakCount] = useState(0);
  const [remainingRoadmapHours, setRemainingRoadmapHours] = useState<number>(0);
  const [browserPerm, setBrowserPerm] = useState<string>(() =>
    typeof window !== 'undefined' && 'Notification' in window
      ? Notification.permission
      : 'unsupported'
  );
  const [sessions, setSessions] = useState<StudySessionRow[]>([]);
  const [statusMsg, setStatusMsg] = useState<{ tone: 'success' | 'error'; text: string } | null>(
    null
  );

  const loadPlanner = async () => {
    const [sessRes, remRes] = await Promise.all([
      fetch('/api/learning/sessions'),
      fetch('/api/learning/reminders'),
    ]);

    if (sessRes.ok) {
      const json = (await sessRes.json()) as {
        sessions: StudySessionRow[];
        learningReminders?: boolean;
        schedule: {
          daily_target_minutes: number;
          preferred_days: string[];
          reminder_time: string;
          streak_count: number;
        };
      };
      setSessions(json.sessions || []);
      if (typeof json.learningReminders === 'boolean') {
        setLearningReminders(json.learningReminders);
      }
      if (json.schedule) {
        setDailyTarget(json.schedule.daily_target_minutes || 60);
        setPreferredDays(json.schedule.preferred_days || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']);
        setReminderTime(json.schedule.reminder_time || '19:00');
        setStreakCount(json.schedule.streak_count || 0);
      }
    }
    if (remRes.ok) {
      const rJson = (await remRes.json()) as { remainingRoadmapHours?: number };
      setRemainingRoadmapHours(rJson.remainingRoadmapHours ?? 0);
    }
  };

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) void loadPlanner();
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!running || paused) return;
    const id = window.setInterval(() => {
      setSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, paused]);

  const formatTimer = (sec: number) => {
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = sec % 60;
    return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
  };

  const handleStopAndSave = async () => {
    if (seconds < 10) {
      setStatusMsg({ tone: 'error', text: 'Study at least 10 seconds before logging a session.' });
      setRunning(false);
      setPaused(false);
      return;
    }
    setSaving(true);
    setStatusMsg(null);
    try {
      const res = await fetch('/api/learning/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          durationSeconds: seconds,
          notes: sessionNotes,
        }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string; streakCount?: number };
      if (!res.ok || !json.ok) {
        setStatusMsg({ tone: 'error', text: json.error || 'Could not log session.' });
        return;
      }
      setRunning(false);
      setPaused(false);
      setSeconds(0);
      setSessionNotes('');
      setStatusMsg({ tone: 'success', text: 'Study session logged and streak updated.' });
      await loadPlanner();
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/learning/sessions', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        dailyTargetMinutes: dailyTarget,
        preferredDays,
        reminderTime,
        learningReminders,
      }),
    });
    if (res.ok) {
      window.dispatchEvent(new Event('lycanor:schedule-updated'));
      setStatusMsg({
        tone: 'success',
        text: `Daily target (${(dailyTarget / 60).toFixed(1)} hrs/day) & alarm at ${reminderTime} saved.`,
      });
    }
  };

  const handleEnableBrowserAlarm = async () => {
    if (!('Notification' in window)) return;
    const perm = await Notification.requestPermission();
    setBrowserPerm(perm);
    if (perm === 'granted') {
      setStatusMsg({ tone: 'success', text: 'Browser study alarm alerts enabled.' });
    }
  };

  const handleTestAlarm = async () => {
    playGentleAlarmChime();
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('LYCANOR Study Alarm (Test)', {
        body: `Daily goal: ${(dailyTarget / 60).toFixed(1)} hrs (${dailyTarget} mins).`,
      });
    }
    const res = await fetch('/api/learning/reminders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ forceTest: true, dailyTargetMinutes: dailyTarget }),
    });
    if (res.ok) {
      setStatusMsg({
        tone: 'success',
        text: 'Alarm chime triggered and learning reminder added to your Notifications inbox!',
      });
    }
  };

  const toggleDay = (day: string) => {
    setPreferredDays((prev) =>
      prev.includes(day) ? (prev.length > 1 ? prev.filter((d) => d !== day) : prev) : [...prev, day]
    );
  };

  const todayMinutes = Math.round(
    sessions
      .filter((s) => s.started_at.slice(0, 10) === new Date().toISOString().slice(0, 10))
      .reduce((acc, s) => acc + s.duration_seconds, 0) / 60
  );
  const dailyHours = (dailyTarget / 60).toFixed(1).replace(/\.0$/, '');
  const remainingTodayMins = Math.max(0, dailyTarget - todayMinutes);
  const estDaysForEnrolled =
    remainingRoadmapHours > 0 ? Math.ceil(remainingRoadmapHours / (dailyTarget / 60)) : 0;

  const progressRatio = Math.min(
    1,
    (todayMinutes + seconds / 60) / Math.max(1, dailyTarget)
  );
  const ringCircumference = 2 * Math.PI * 52;
  const ringOffset = ringCircumference * (1 - progressRatio);

  return (
    <Card padding="lg" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-dark">
            Daily Study Planner, Hours &amp; Alarm Reminder
          </h2>
          <p className="text-xs text-grey">
            Today: {todayMinutes} / {dailyTarget} mins ({dailyHours} hrs/day) ·{' '}
            {remainingTodayMins > 0
              ? `${remainingTodayMins} mins left today`
              : 'Daily target completed!'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {estDaysForEnrolled > 0 && (
            <Badge tone="aqua">
              {remainingRoadmapHours}h left · ~{estDaysForEnrolled}d at current pace
            </Badge>
          )}
          <Badge tone="terracotta">
            <Flame className="h-3.5 w-3.5" aria-hidden="true" />
            {streakCount} day streak
          </Badge>
        </div>
      </div>

      {statusMsg && <Alert tone={statusMsg.tone}>{statusMsg.text}</Alert>}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Live Timer with Circular SVG Progress */}
        <div className="rounded-2xl border border-border-subtle bg-cream p-5 space-y-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-olive">
            Live Focus Timer
          </p>
          <div className="flex items-center gap-5">
            <div className="relative flex h-32 w-32 shrink-0 items-center justify-center">
              <svg className="h-32 w-32 -rotate-90" viewBox="0 0 120 120" aria-hidden="true">
                <circle
                  cx="60"
                  cy="60"
                  r="52"
                  fill="none"
                  stroke="var(--ly-border)"
                  strokeWidth="8"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="52"
                  fill="none"
                  stroke="var(--ly-indigo)"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={ringOffset}
                  className="transition-all duration-300"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-mono text-lg font-bold text-dark" aria-live="off">
                  {formatTimer(seconds)}
                </span>
                <span className="text-[10px] font-medium text-grey">
                  {Math.round(progressRatio * 100)}% goal
                </span>
              </div>
            </div>
            <div className="space-y-1 text-xs text-grey">
              <p className="font-semibold text-dark">
                Daily Target: {dailyHours} hr(s) ({dailyTarget} mins)
              </p>
              <p>Logged today: {todayMinutes} mins</p>
              <p>Remaining today: {remainingTodayMins} mins</p>
              <p>Alarm time: {learningReminders ? reminderTime : 'Paused'}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {!running ? (
              <Button
                onClick={() => {
                  setRunning(true);
                  setPaused(false);
                }}
              >
                <Play className="h-4 w-4" aria-hidden="true" />
                Start
              </Button>
            ) : paused ? (
              <Button onClick={() => setPaused(false)}>
                <Play className="h-4 w-4" aria-hidden="true" />
                Resume
              </Button>
            ) : (
              <Button variant="secondary" onClick={() => setPaused(true)}>
                <Pause className="h-4 w-4" aria-hidden="true" />
                Pause
              </Button>
            )}

            {running && (
              <Button variant="accent" loading={saving} onClick={handleStopAndSave}>
                <Square className="h-4 w-4" aria-hidden="true" />
                Stop &amp; Save
              </Button>
            )}

            {seconds > 0 && !running && (
              <Button variant="ghost" onClick={() => setSeconds(0)}>
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Reset
              </Button>
            )}
          </div>
          <div>
            <label htmlFor="session-notes" className="block text-xs font-medium text-grey">
              What did you practise in this session?
            </label>
            <input
              id="session-notes"
              type="text"
              value={sessionNotes}
              onChange={(e) => setSessionNotes(e.target.value)}
              placeholder="e.g. Completed Module 2 layout exercises"
              className="mt-1 min-h-10 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
            />
          </div>
        </div>

        {/* Custom Schedule, Daily Alarm & Recent History */}
        <div className="space-y-4">
          <form
            onSubmit={handleSaveSchedule}
            className="space-y-3 rounded-2xl border border-border-subtle p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-semibold text-dark">
                <Calendar className="h-4 w-4 text-forest" aria-hidden="true" />
                Daily Hours &amp; Alarm Reminder
              </div>
              <label className="flex items-center gap-1.5 text-xs font-medium text-dark cursor-pointer">
                <input
                  type="checkbox"
                  checked={learningReminders}
                  onChange={(e) => setLearningReminders(e.target.checked)}
                  className="h-4 w-4 accent-forest"
                />
                Alarm Active
              </label>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="sched-target" className="block text-xs text-grey">
                  Daily study target (mins · {(dailyTarget / 60).toFixed(1)} hrs)
                </label>
                <input
                  id="sched-target"
                  type="number"
                  min={15}
                  max={360}
                  step={15}
                  value={dailyTarget}
                  onChange={(e) => setDailyTarget(Number(e.target.value) || 60)}
                  className="mt-1 min-h-10 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
                />
              </div>
              <div>
                <label htmlFor="sched-time" className="block text-xs text-grey">
                  Daily alarm time
                </label>
                <input
                  id="sched-time"
                  type="time"
                  value={reminderTime}
                  onChange={(e) => setReminderTime(e.target.value)}
                  className="mt-1 min-h-10 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => toggleDay(d)}
                  aria-pressed={preferredDays.includes(d)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium cursor-pointer ${
                    preferredDays.includes(d)
                      ? 'bg-forest text-white'
                      : 'bg-sage/60 text-dark'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <Button type="submit" size="sm">
                Save Schedule &amp; Alarm
              </Button>
              {browserPerm !== 'granted' && browserPerm !== 'unsupported' && (
                <Button size="sm" variant="outline" onClick={handleEnableBrowserAlarm}>
                  <BellRing className="h-3.5 w-3.5" aria-hidden="true" />
                  Enable Browser Alerts
                </Button>
              )}
              <Button size="sm" variant="secondary" onClick={handleTestAlarm}>
                <AlarmClock className="h-3.5 w-3.5" aria-hidden="true" />
                Test Alarm &amp; Notification
              </Button>
            </div>
          </form>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-grey">
              Recent Study History
            </p>
            {sessions.length === 0 ? (
              <p className="mt-1 text-xs text-grey">No study sessions logged yet.</p>
            ) : (
              <ul className="mt-2 space-y-1.5">
                {sessions.slice(0, 4).map((s) => (
                  <li
                    key={s.id}
                    className="flex items-center justify-between rounded-lg bg-cream px-3 py-2 text-xs"
                  >
                    <span className="truncate font-medium text-dark">
                      {s.notes || s.learning_paths?.title || 'Focused study session'}
                    </span>
                    <span className="shrink-0 text-olive font-semibold">
                      {Math.max(1, Math.round(s.duration_seconds / 60))} min
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}
