'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Bell, CheckCheck, Trash2 } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

interface NotificationRow {
  id: string;
  category: string;
  title: string;
  body: string;
  link_url: string | null;
  is_read: boolean;
  created_at: string;
}

export function NotificationsClient() {
  const [items, setItems] = useState<NotificationRow[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const res = await fetch('/api/notifications');
    if (res.ok) {
      const json = (await res.json()) as { notifications?: NotificationRow[] };
      setItems(json.notifications || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    let active = true;
    fetch('/api/notifications')
      .then((res) => (res.ok ? res.json() : { notifications: [] }))
      .then((json: { notifications?: NotificationRow[] }) => {
        if (active) {
          setItems(json.notifications || []);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const act = async (action: 'mark_read' | 'mark_all_read' | 'clear_all', id?: string) => {
    await fetch('/api/notifications', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, id }),
    });
    await load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-dark">
            <Bell className="h-6 w-6 text-dark" aria-hidden="true" />
            Notifications
          </h1>
          <p className="text-sm text-grey">
            Announcements, learning reminders, project updates, and account security alerts.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => act('mark_all_read')}>
            <CheckCheck className="h-4 w-4" aria-hidden="true" />
            Mark all read
          </Button>
          <Button variant="ghost" size="sm" onClick={() => act('clear_all')}>
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Clear all
          </Button>
        </div>
      </div>

      {loading ? (
        <Card>Loading notifications...</Card>
      ) : items.length === 0 ? (
        <Card>
          <p className="text-sm text-grey">No notifications right now.</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {items.map((n) => (
            <Card key={n.id} muted={!n.is_read} className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Badge tone={n.category === 'security' ? 'danger' : 'olive'}>
                    {n.category}
                  </Badge>
                  {!n.is_read && <Badge tone="terracotta">Unread</Badge>}
                </div>
                <p className="text-sm font-semibold text-dark">{n.title}</p>
                <p className="text-xs text-grey">{n.body}</p>
                <div className="flex items-center gap-3 pt-1 text-xs">
                  <span className="text-grey">
                    {new Date(n.created_at).toLocaleString('en-IN')}
                  </span>
                  {n.link_url && (
                    <Link href={n.link_url} className="font-semibold text-forest hover:underline">
                      Open
                    </Link>
                  )}
                </div>
              </div>
              {!n.is_read && (
                <Button size="sm" variant="outline" onClick={() => act('mark_read', n.id)}>
                  Mark read
                </Button>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
