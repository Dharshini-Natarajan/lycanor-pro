'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { AlarmClock, BellRing, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';

interface ReminderConfig {
  enabled: boolean;
  dailyTargetMinutes: number;
  preferredDays: string[];
  reminderTime: string;
}

export function playGentleAlarmChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99]; // C5 -> E5 -> G5 soft triad
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + i * 0.16);
      gain.gain.setValueAtTime(0.001, ctx.currentTime + i * 0.16);
      gain.gain.exponentialRampToValueAtTime(0.08, ctx.currentTime + i * 0.16 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.16 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + i * 0.16);
      osc.stop(ctx.currentTime + i * 0.16 + 0.36);
    });
  } catch {
    // Ignore autoplay restriction if user has not interacted yet
  }
}

export function StudyReminderWatcher({ authenticated }: { authenticated: boolean }) {
  const [config, setConfig] = useState<ReminderConfig | null>(null);
  const [alarmOpen, setAlarmOpen] = useState(false);
  const [snoozeUntilMs, setSnoozeUntilMs] = useState<number | null>(null);
  const lastFiredDayRef = useRef<string | null>(null);

  useEffect(() => {
    if (!authenticated) return;
    let active = true;

    const fetchConfig = () => {
      fetch('/api/learning/reminders')
        .then((r) => (r.ok ? r.json() : null))
        .then((json: ReminderConfig | null) => {
          if (active && json) setConfig(json);
        })
        .catch(() => {});
    };

    fetchConfig();
    const onScheduleUpdated = () => fetchConfig();
    window.addEventListener('lycanor:schedule-updated', onScheduleUpdated);

    return () => {
      active = false;
      window.removeEventListener('lycanor:schedule-updated', onScheduleUpdated);
    };
  }, [authenticated]);

  useEffect(() => {
    if (!authenticated || !config || !config.enabled) return;

    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    const checkAlarm = () => {
      const now = new Date();
      const todayKey = now.toISOString().slice(0, 10);
      const dayAbbr = dayNames[now.getDay()];
      const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(
        now.getMinutes()
      ).padStart(2, '0')}`;

      const snoozeDue = snoozeUntilMs !== null && Date.now() >= snoozeUntilMs;
      const scheduledMatch =
        config.preferredDays.includes(dayAbbr) &&
        hhmm === config.reminderTime &&
        lastFiredDayRef.current !== todayKey &&
        window.localStorage.getItem('lycanor-alarm-fired-date') !== todayKey;

      if (scheduledMatch || snoozeDue) {
        lastFiredDayRef.current = todayKey;
        window.localStorage.setItem('lycanor-alarm-fired-date', todayKey);
        setSnoozeUntilMs(null);
        setAlarmOpen(true);
        playGentleAlarmChime();

        if ('Notification' in window && Notification.permission === 'granted') {
          new Notification('LYCANOR Study Alarm', {
            body: `Time for your ${(config.dailyTargetMinutes / 60).toFixed(1)} hr (${config.dailyTargetMinutes} min) study goal!`,
          });
        }

        void fetch('/api/learning/reminders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ dailyTargetMinutes: config.dailyTargetMinutes }),
        });
      }
    };

    const interval = window.setInterval(checkAlarm, 15_000);
    return () => window.clearInterval(interval);
  }, [authenticated, config, snoozeUntilMs]);

  if (!alarmOpen || !config) return null;

  const targetHrs = (config.dailyTargetMinutes / 60).toFixed(1).replace(/\.0$/, '');

  return (
    <div
      role="alert"
      className="fixed bottom-20 left-4 z-50 w-[min(380px,calc(100vw-2rem))] rounded-2xl border border-forest/30 bg-surface p-4 shadow-2xl lg:bottom-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ly-gradient-ai text-white">
            <AlarmClock className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-bold text-dark">Daily Study Alarm</p>
            <p className="mt-0.5 text-xs text-grey">
              Time for your {targetHrs} hr ({config.dailyTargetMinutes} min) daily learning goal.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setAlarmOpen(false)}
          aria-label="Dismiss study alarm"
          className="text-grey hover:text-dark cursor-pointer"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <Link
          href="/learning"
          onClick={() => setAlarmOpen(false)}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-xl bg-forest px-3.5 text-xs font-semibold text-white"
        >
          <BellRing className="h-3.5 w-3.5" aria-hidden="true" />
          Start Timer Now
        </Link>
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            setAlarmOpen(false);
            setSnoozeUntilMs(Date.now() + 10 * 60_000);
          }}
        >
          Snooze 10m
        </Button>
      </div>
    </div>
  );
}
