'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  CheckCheck,
  CheckCircle2,
  Loader2,
  MessageSquare,
  PlusCircle,
  RefreshCw,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { createClient, isSupabasePublicConfigured } from '@/lib/supabase/client';
import type { UserRole } from '@/lib/auth/session';

interface MessageRow {
  id: string;
  sender_id: string;
  sender_name?: string;
  sender_role?: string;
  body: string;
  created_at: string;
}

interface ConversationRow {
  id: string;
  subject: string;
  conversation_type: string;
  status: string;
  topic_category: string;
  resolved_at: string | null;
  created_at: string;
  updated_at: string;
  unreadCount: number;
  otherLastReadAt: string | null;
  messages: MessageRow[];
}

const TOPIC_OPTIONS = [
  { value: 'learning', label: 'Learning & Roadmaps' },
  { value: 'technical', label: 'Technical Problem / Bug' },
  { value: 'projects', label: 'Projects & Deliverables' },
  { value: 'feedback', label: 'Platform Feedback / Assistance' },
  { value: 'general', label: 'General Inquiry' },
] as const;

export function MessagesClient({
  currentUserId,
  role,
}: {
  currentUserId: string;
  role: UserRole;
}) {
  const [conversations, setConversations] = useState<ConversationRow[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [creating, setCreating] = useState(false);

  const [newSubject, setNewSubject] = useState('');
  const [newCategory, setNewCategory] = useState<string>('general');
  const [newInitialMessage, setNewInitialMessage] = useState('');
  const [replyText, setReplyText] = useState('');
  const [showNewForm, setShowNewForm] = useState(false);
  const [realtimeLive, setRealtimeLive] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ tone: 'success' | 'error'; text: string } | null>(
    null
  );

  const scrollBottomRef = useRef<HTMLDivElement>(null);

  const markConversationRead = useCallback(async (convId: string) => {
    try {
      await fetch('/api/messages', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'mark_read', conversationId: convId }),
      });
      setConversations((prev) =>
        prev.map((c) => (c.id === convId ? { ...c, unreadCount: 0 } : c))
      );
    } catch {
      // ignore transient network failure
    }
  }, []);

  const loadConversations = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      try {
        const res = await fetch('/api/messages');
        if (!res.ok) {
          if (!silent) {
            setStatusMsg({ tone: 'error', text: 'Could not load your conversations.' });
          }
          return;
        }
        const json = (await res.json()) as { conversations?: ConversationRow[] };
        const list = json.conversations || [];
        setConversations(list);

        if (list.length > 0 && !selectedId) {
          setSelectedId(list[0].id);
          if (list[0].unreadCount > 0) {
            void markConversationRead(list[0].id);
          }
        }
      } catch {
        if (!silent) {
          setStatusMsg({ tone: 'error', text: 'Network error loading messages.' });
        }
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [markConversationRead, selectedId]
  );

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) void loadConversations();
    });
    return () => {
      active = false;
    };
  }, [loadConversations]);

  // Realtime subscription + resilient polling fallback
  useEffect(() => {
    let channel: ReturnType<ReturnType<typeof createClient>['channel']> | null = null;
    if (isSupabasePublicConfigured()) {
      try {
        const supabase = createClient();
        channel = supabase
          .channel(`lycanor-messages-${currentUserId}`)
          .on(
            'postgres_changes',
            { event: '*', schema: 'public', table: 'messages' },
            () => {
              void loadConversations(true);
            }
          )
          .on(
            'postgres_changes',
            { event: '*', schema: 'public', table: 'conversations' },
            () => {
              void loadConversations(true);
            }
          )
          .subscribe((status) => {
            setRealtimeLive(status === 'SUBSCRIBED');
          });
      } catch {
        // fallback polling remains active
      }
    }

    const timer = window.setInterval(() => {
      void loadConversations(true);
    }, 12000);

    return () => {
      window.clearInterval(timer);
      if (channel && isSupabasePublicConfigured()) {
        try {
          void createClient().removeChannel(channel);
        } catch {
          // ignore
        }
      }
    };
  }, [currentUserId, loadConversations]);

  const activeConv = conversations.find((c) => c.id === selectedId) ?? null;

  useEffect(() => {
    let active = true;
    if (activeConv && activeConv.unreadCount > 0) {
      Promise.resolve().then(() => {
        if (active) void markConversationRead(activeConv.id);
      });
    }
    return () => {
      active = false;
    };
  }, [activeConv, markConversationRead]);

  useEffect(() => {
    scrollBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConv?.messages.length, selectedId]);

  const handleSelectThread = (conv: ConversationRow) => {
    setSelectedId(conv.id);
    if (conv.unreadCount > 0) {
      void markConversationRead(conv.id);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    setCreating(true);
    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create_conversation',
          subject: newSubject,
          topicCategory: newCategory,
          initialMessage: newInitialMessage,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        error?: string;
        conversationId?: string;
      };
      if (!res.ok || !json.ok) {
        setStatusMsg({ tone: 'error', text: json.error || 'Could not start conversation.' });
        return;
      }
      setNewSubject('');
      setNewInitialMessage('');
      setNewCategory('general');
      setShowNewForm(false);
      setSelectedId(json.conversationId || null);
      setStatusMsg({ tone: 'success', text: 'Message sent to LYCANOR Administration.' });
      await loadConversations(true);
    } catch {
      setStatusMsg({ tone: 'error', text: 'Network error while sending message.' });
    } finally {
      setCreating(false);
    }
  };

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId || !replyText.trim()) return;
    setSending(true);
    setStatusMsg(null);
    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'send_message',
          conversationId: selectedId,
          body: replyText,
        }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setStatusMsg({ tone: 'error', text: json.error || 'Could not send reply.' });
        return;
      }
      setReplyText('');
      await loadConversations(true);
    } catch {
      setStatusMsg({ tone: 'error', text: 'Network error while sending reply.' });
    } finally {
      setSending(false);
    }
  };

  const totalUnread = conversations.reduce((acc, c) => acc + (c.unreadCount || 0), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="flex items-center gap-2 text-2xl font-bold text-dark">
              <MessageSquare className="h-6 w-6 text-forest" aria-hidden="true" />
              Messages with LYCANOR Administration
            </h1>
            {totalUnread > 0 && (
              <Badge tone="terracotta">{totalUnread} unread</Badge>
            )}
            <Badge tone={realtimeLive ? 'success' : 'neutral'}>
              {realtimeLive ? 'Live sync active' : 'Auto-sync'}
            </Badge>
          </div>
          <p className="mt-1 text-sm text-grey">
            {role === 'company'
              ? 'Communicate directly with authorised LYCANOR project coordinators.'
              : 'Ask questions, discuss roadmaps or projects, report technical problems, and receive direct replies from LYCANOR administrators.'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => void loadConversations(false)}>
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Refresh
          </Button>
          <Button onClick={() => setShowNewForm((v) => !v)}>
            <PlusCircle className="h-4 w-4" aria-hidden="true" />
            New Message to Admin
          </Button>
        </div>
      </div>

      {statusMsg && <Alert tone={statusMsg.tone}>{statusMsg.text}</Alert>}

      {showNewForm && (
        <Card padding="lg">
          <h2 className="text-base font-semibold text-dark">
            Send a message to LYCANOR Administration
          </h2>
          <p className="mt-0.5 text-xs text-grey">
            Each conversation stays private between your account and authorised LYCANOR administrators.
          </p>
          <form onSubmit={handleCreate} className="mt-4 space-y-3">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label htmlFor="conv-subject" className="block text-xs font-medium text-grey">
                  Subject
                </label>
                <input
                  id="conv-subject"
                  type="text"
                  required
                  minLength={3}
                  value={newSubject}
                  onChange={(e) => setNewSubject(e.target.value)}
                  placeholder="e.g. Roadmap question, Bug report, Project clarification"
                  className="mt-1 min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3.5 text-sm"
                />
              </div>
              <div>
                <label htmlFor="conv-category" className="block text-xs font-medium text-grey">
                  Topic
                </label>
                <select
                  id="conv-category"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  className="mt-1 min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
                >
                  {TOPIC_OPTIONS.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label htmlFor="conv-body" className="block text-xs font-medium text-grey">
                Message details
              </label>
              <textarea
                id="conv-body"
                rows={4}
                required
                minLength={2}
                value={newInitialMessage}
                onChange={(e) => setNewInitialMessage(e.target.value)}
                placeholder="Describe your question, roadmap concern, or technical issue..."
                className="mt-1 w-full rounded-xl border border-border-subtle bg-surface p-3.5 text-sm"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <Button type="submit" loading={creating}>
                <Send className="h-4 w-4" aria-hidden="true" />
                Send to Administration
              </Button>
              <Button type="button" variant="outline" onClick={() => setShowNewForm(false)}>
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-dark">
              Your Conversations ({conversations.length})
            </h2>
          </div>

          {loading ? (
            <div className="flex items-center gap-2 py-8 justify-center text-xs text-grey">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Loading conversations...
            </div>
          ) : conversations.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border-subtle bg-cream p-6 text-center space-y-2">
              <MessageSquare className="mx-auto h-7 w-7 text-grey" aria-hidden="true" />
              <p className="text-xs font-semibold text-dark">No messages yet</p>
              <p className="text-[11px] text-grey">
                Start a conversation to reach LYCANOR administrators directly.
              </p>
              <Button size="sm" onClick={() => setShowNewForm(true)}>
                Start Conversation
              </Button>
            </div>
          ) : (
            <ul className="space-y-2 max-h-[520px] overflow-y-auto pr-1">
              {conversations.map((c) => {
                const lastMsg = c.messages[c.messages.length - 1];
                return (
                  <li key={c.id}>
                    <button
                      type="button"
                      onClick={() => handleSelectThread(c)}
                      className={`w-full rounded-xl border p-3 text-left text-xs transition cursor-pointer ${
                        c.id === selectedId
                          ? 'border-forest bg-sage/60'
                          : c.unreadCount > 0
                          ? 'border-[#09090B]/40 bg-[#F4F4F5] dark:border-white/35 dark:bg-[#27272A] hover:bg-sage/30'
                          : 'border-border-subtle bg-cream hover:bg-sage/30'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-dark truncate">{c.subject}</span>
                        <div className="flex items-center gap-1 shrink-0">
                          {c.unreadCount > 0 && (
                            <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#09090B] px-1.5 text-[10px] font-bold text-white dark:bg-white dark:text-[#09090B]">
                              {c.unreadCount}
                            </span>
                          )}
                          <Badge
                            tone={
                              c.status === 'resolved'
                                ? 'success'
                                : c.status === 'closed'
                                ? 'neutral'
                                : 'olive'
                            }
                          >
                            {c.status}
                          </Badge>
                        </div>
                      </div>
                      {lastMsg && (
                        <p className="mt-1 text-[11px] text-grey line-clamp-1">
                          {lastMsg.sender_id === currentUserId ? 'You: ' : 'Admin: '}
                          {lastMsg.body}
                        </p>
                      )}
                      <div className="mt-1.5 flex items-center justify-between text-[10px] text-grey">
                        <span>{c.topic_category}</span>
                        <span>{new Date(c.updated_at).toLocaleString('en-IN')}</span>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <Card padding="lg" className="lg:col-span-8 flex flex-col justify-between space-y-4">
          {!activeConv ? (
            <div className="flex min-h-80 flex-col items-center justify-center text-center space-y-2">
              <ShieldCheck className="h-9 w-9 text-forest" aria-hidden="true" />
              <p className="text-sm font-semibold text-dark">Direct LYCANOR Support Inbox</p>
              <p className="max-w-sm text-xs text-grey">
                Select an existing conversation on the left or click &ldquo;New Message to Admin&rdquo; to reach LYCANOR administration.
              </p>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-3">
                <div>
                  <h2 className="text-lg font-semibold text-dark">{activeConv.subject}</h2>
                  <p className="text-xs text-grey">
                    Topic: {activeConv.topic_category} · Channel:{' '}
                    {activeConv.conversation_type.replace('_', ' ')}
                  </p>
                </div>
                <Badge
                  tone={
                    activeConv.status === 'resolved'
                      ? 'success'
                      : activeConv.status === 'closed'
                      ? 'neutral'
                      : 'olive'
                  }
                >
                  {activeConv.status === 'resolved' && (
                    <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                  )}
                  {activeConv.status}
                </Badge>
              </div>

              {activeConv.status === 'resolved' && (
                <Alert tone="success">
                  This conversation was marked resolved by LYCANOR Administration. Sending a follow-up message below will automatically reopen it.
                </Alert>
              )}

              <div className="max-h-[380px] space-y-3 overflow-y-auto rounded-xl bg-cream p-4">
                {(activeConv.messages || []).map((m) => {
                  const mine = m.sender_id === currentUserId;
                  const seenByAdmin =
                    mine &&
                    activeConv.otherLastReadAt &&
                    new Date(activeConv.otherLastReadAt).getTime() >=
                      new Date(m.created_at).getTime();

                  return (
                    <div
                      key={m.id}
                      className={`rounded-2xl p-3.5 text-sm ${
                        mine
                          ? 'ml-8 sm:ml-14 bg-forest text-white'
                          : 'mr-8 sm:mr-14 border border-border-subtle bg-surface text-dark'
                      }`}
                    >
                      <div className="mb-1 flex items-center justify-between gap-2 text-[11px] opacity-80">
                        <span className="font-semibold">
                          {mine ? 'You' : m.sender_name || 'LYCANOR Administration'}
                        </span>
                        <span>{new Date(m.created_at).toLocaleString('en-IN')}</span>
                      </div>
                      <p className="whitespace-pre-line">{m.body}</p>
                      {mine && (
                        <div className="mt-1.5 flex items-center justify-end gap-1 text-[10px] opacity-80">
                          {seenByAdmin ? (
                            <>
                              <CheckCheck className="h-3 w-3" aria-hidden="true" />
                              <span>Read by Admin</span>
                            </>
                          ) : (
                            <>
                              <Check className="h-3 w-3" aria-hidden="true" />
                              <span>Delivered</span>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
                <div ref={scrollBottomRef} />
              </div>

              <form onSubmit={handleReply} className="flex gap-2">
                <input
                  type="text"
                  required
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Write a reply to LYCANOR Administration..."
                  aria-label="Reply message"
                  className="min-h-11 flex-1 rounded-xl border border-border-subtle bg-surface px-3.5 text-sm"
                />
                <Button type="submit" loading={sending}>
                  <Send className="h-4 w-4" aria-hidden="true" />
                  Send
                </Button>
              </form>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
