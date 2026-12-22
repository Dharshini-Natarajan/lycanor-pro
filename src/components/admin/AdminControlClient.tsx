'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Building2,
  CheckCircle2,
  FolderKanban,
  IndianRupee,
  Megaphone,
  MessageSquare,
  Send,
  Shield,
  Target,
  Users,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';

interface AdminPayload {
  stats: Record<string, number>;
  users: {
    id: string;
    role: string;
    full_name: string;
    email: string;
    country: string;
    skills: string[];
    verified_skills: string[];
    is_email_verified: boolean;
    account_status: string;
  }[];
  companies: {
    id: string;
    company_name: string;
    industry: string;
    business_email: string;
    is_verified: boolean;
    account_status: string;
  }[];
  enquiries: {
    id: string;
    company_id: string | null;
    company_name: string;
    project_title: string;
    project_description: string;
    expected_deliverables: string;
    status: string;
    budget_range: string;
  }[];
  projects: {
    id: string;
    company_id: string;
    title: string;
    status: string;
    progress_percent: number;
    company_profiles: { company_name: string } | null;
    project_assignments: { id: string; partner_user_id: string; role_title: string; is_paid: boolean }[];
  }[];
  invoices: {
    id: string;
    invoice_number: string;
    amount: number;
    currency: string;
    status: string;
  }[];
  compensation: {
    id: string;
    amount: number;
    currency: string;
    status: string;
    company_projects: { title: string } | null;
  }[];
  submissions: {
    id: string;
    written_explanation: string;
    status: string;
    assignments: { title: string } | null;
  }[];
  finalProjects: {
    id: string;
    title: string;
    status: string;
    github_url: string | null;
    tech_stack: string[];
    learning_paths: { title: string } | null;
    profiles: { full_name: string; email: string } | null;
  }[];
  conversations: {
    id: string;
    subject: string;
    conversation_type: string;
    status: string;
    topic_category: string;
    updated_at: string;
    unreadCount: number;
    senderProfile: {
      id: string;
      full_name: string;
      email: string;
      role: string;
      country: string;
      account_status: string;
    } | null;
    messages: {
      id: string;
      sender_id: string;
      sender_name: string;
      sender_role: string;
      body: string;
      created_at: string;
    }[];
  }[];
  reports: {
    id: string;
    post_id: string | null;
    reason: string;
    status: string;
    posts: { caption: string } | null;
  }[];
  tickets: {
    id: string;
    subject: string;
    category: string;
    status: string;
    description: string;
  }[];
  auditLogs: {
    id: string;
    action: string;
    entity_type: string;
    created_at: string;
  }[];
  opportunities: {
    id: string;
    title: string;
    opportunity_type: string;
    is_published_to_learners: boolean;
    status: string;
    deadline: string | null;
    company_profiles: { company_name: string } | null;
  }[];
  opportunityInterests: {
    id: string;
    user_id: string;
    statement: string;
    status: string;
    opportunities: { title: string } | null;
    profiles: { full_name: string; email: string; verified_skills: string[] } | null;
  }[];
}

export function AdminControlClient() {
  const [data, setData] = useState<AdminPayload | null>(null);
  const [tab, setTab] = useState<
    | 'overview'
    | 'messages'
    | 'users'
    | 'projects'
    | 'opportunities'
    | 'finance'
    | 'learning'
    | 'community'
    | 'audit'
  >('overview');
  const [statusMsg, setStatusMsg] = useState<{ tone: 'success' | 'error'; text: string } | null>(
    null
  );

  // Project creation form
  const [projCompanyId, setProjCompanyId] = useState('');
  const [projTitle, setProjTitle] = useState('');
  const [projDesc, setProjDesc] = useState('');
  const [projScope, setProjScope] = useState('');
  const [projDeliv, setProjDeliv] = useState('');

  // Manual partner assignment form
  const [assignProjId, setAssignProjId] = useState('');
  const [assignPartnerId, setAssignPartnerId] = useState('');
  const [assignRoleTitle, setAssignRoleTitle] = useState('Project Developer');
  const [assignResp, setAssignResp] = useState('');
  const [assignPaid, setAssignPaid] = useState(true);
  const [assignComp, setAssignComp] = useState(5000);

  // Announcement & Learning Path forms
  const [announceText, setAnnounceText] = useState('');
  const [lpTitle, setLpTitle] = useState('');
  const [lpCategory, setLpCategory] = useState('');
  const [lpDesc, setLpDesc] = useState('');

  // Ticket reply
  const [ticketReplyMap, setTicketReplyMap] = useState<Record<string, string>>({});

  // Admin Messages Management state
  const [selectedConvId, setSelectedConvId] = useState<string | null>(null);
  const [msgFilter, setMsgFilter] = useState<'all' | 'unread' | 'open' | 'resolved'>('all');
  const [msgSearch, setMsgSearch] = useState('');
  const [adminReplyBody, setAdminReplyBody] = useState('');

  // Opportunity creation state
  const [oppTitle, setOppTitle] = useState('');
  const [oppType, setOppType] = useState<'project' | 'internship' | 'job'>('project');
  const [oppDesc, setOppDesc] = useState('');
  const [oppSkills, setOppSkills] = useState('');
  const [oppEligibility, setOppEligibility] = useState(
    'Verified practical skills and completed LYCANOR roadmap module'
  );
  const [oppPublish, setOppPublish] = useState(true);

  const loadAdmin = useCallback(async () => {
    const res = await fetch('/api/admin');
    if (res.ok) {
      const json = (await res.json()) as AdminPayload;
      setData(json);
      if (json.companies[0] && !projCompanyId) setProjCompanyId(json.companies[0].id);
      if (json.projects[0] && !assignProjId) setAssignProjId(json.projects[0].id);
      const learners = json.users.filter((u) => u.role === 'learner');
      if (learners[0] && !assignPartnerId) setAssignPartnerId(learners[0].id);
    }
  }, [assignPartnerId, assignProjId, projCompanyId]);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) void loadAdmin();
    });
    return () => {
      active = false;
    };
  }, [loadAdmin]);

  const runAction = async (payload: Record<string, unknown>, successText: string) => {
    setStatusMsg(null);
    const res = await fetch('/api/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const json = (await res.json()) as { ok?: boolean; error?: string };
    if (!res.ok || !json.ok) {
      setStatusMsg({ tone: 'error', text: json.error || 'Admin operation failed.' });
      return false;
    }
    setStatusMsg({ tone: 'success', text: successText });
    await loadAdmin();
    return true;
  };

  if (!data) return <Card>Loading Administrator Control Centre...</Card>;

  const learners = data.users.filter((u) => u.role === 'learner');

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-5">
        <div>
          <Badge tone="terracotta">Restricted Administrator Console</Badge>
          <h1 className="mt-2 flex items-center gap-2 text-2xl font-bold text-dark">
            <Shield className="h-6 w-6 text-forest" aria-hidden="true" />
            LYCANOR Control Centre
          </h1>
          <p className="text-sm text-grey">
            Real-time operational telemetry, manual project-partner selection, verification, and
            governance.
          </p>
        </div>
      </div>

      {statusMsg && <Alert tone={statusMsg.tone}>{statusMsg.text}</Alert>}

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'overview' as const, label: 'Overview & Analytics', icon: BarChart3 },
          {
            id: 'messages' as const,
            label: `User Messages${data.stats.unreadMessages ? ` (${data.stats.unreadMessages})` : ''}`,
            icon: MessageSquare,
          },
          { id: 'users' as const, label: 'Users & Companies', icon: Users },
          { id: 'projects' as const, label: 'Manual Project Delivery', icon: FolderKanban },
          { id: 'opportunities' as const, label: 'Opportunities & Selection', icon: Target },
          { id: 'finance' as const, label: 'Financials', icon: IndianRupee },
          { id: 'learning' as const, label: 'Learning & Reviews', icon: BookOpen },
          { id: 'community' as const, label: 'Community & Tickets', icon: Megaphone },
          { id: 'audit' as const, label: 'Audit Logs', icon: Building2 },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex min-h-10 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-medium cursor-pointer ${
                tab === t.id
                  ? 'border-forest bg-forest text-white'
                  : 'border-border-subtle bg-surface text-dark hover:bg-sage/60'
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* OVERVIEW */}
      {tab === 'overview' && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Total Registered Users', value: data.stats.totalUsers },
            { label: 'Verified Users', value: data.stats.verifiedUsers },
            { label: 'Registered Companies', value: data.stats.totalCompanies },
            { label: 'Learning Enrolments', value: data.stats.totalEnrolments },
            { label: 'Completed Paths', value: data.stats.completedPaths },
            { label: 'Service Enquiries', value: data.stats.totalEnquiries },
            { label: 'Active Projects', value: data.stats.activeProjects },
            { label: 'Paid Revenue (INR)', value: data.stats.paidRevenue },
            { label: 'Pending Support Tickets', value: data.stats.pendingTickets },
            { label: 'Unread User Messages', value: data.stats.unreadMessages || 0 },
            { label: 'AI Studio Requests', value: data.stats.aiRequestsCount },
          ].map((m) => (
            <Card key={m.label}>
              <p className="text-xs text-grey">{m.label}</p>
              <p className="mt-1 text-2xl font-bold text-dark">{m.value}</p>
            </Card>
          ))}
        </div>
      )}

      {/* USER-TO-ADMIN MESSAGES MANAGEMENT */}
      {tab === 'messages' && (() => {
        const filteredConvs = (data.conversations || []).filter((c) => {
          if (msgFilter === 'unread' && c.unreadCount === 0) return false;
          if (msgFilter === 'open' && c.status !== 'open') return false;
          if (msgFilter === 'resolved' && c.status !== 'resolved') return false;
          if (msgSearch.trim()) {
            const q = msgSearch.toLowerCase();
            return (
              c.subject.toLowerCase().includes(q) ||
              (c.senderProfile?.full_name || '').toLowerCase().includes(q) ||
              (c.senderProfile?.email || '').toLowerCase().includes(q)
            );
          }
          return true;
        });
        const activeConv =
          filteredConvs.find((c) => c.id === selectedConvId) ?? filteredConvs[0] ?? null;

        return (
          <div className="grid gap-6 lg:grid-cols-12">
            <Card className="lg:col-span-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-semibold text-dark">
                  Inbox ({filteredConvs.length})
                </h2>
                <div className="flex flex-wrap gap-1">
                  {(['all', 'unread', 'open', 'resolved'] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setMsgFilter(f)}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-medium capitalize cursor-pointer ${
                        msgFilter === f
                          ? 'bg-forest text-white'
                          : 'bg-cream text-grey hover:text-dark'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>
              <input
                type="search"
                value={msgSearch}
                onChange={(e) => setMsgSearch(e.target.value)}
                placeholder="Search by user name, email, or subject..."
                aria-label="Search user messages"
                className="min-h-10 w-full rounded-xl border border-border-subtle bg-surface px-3 text-xs"
              />
              {filteredConvs.length === 0 ? (
                <p className="py-6 text-center text-xs text-grey">
                  No conversations match this filter.
                </p>
              ) : (
                <ul className="max-h-[480px] space-y-2 overflow-y-auto pr-1">
                  {filteredConvs.map((c) => (
                    <li key={c.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedConvId(c.id);
                          if (c.unreadCount > 0) {
                            void runAction(
                              { action: 'mark_conversation_read', conversationId: c.id },
                              'Marked conversation as read.'
                            );
                          }
                        }}
                        className={`w-full rounded-xl border p-3 text-left text-xs transition cursor-pointer ${
                          activeConv?.id === c.id
                            ? 'border-forest bg-sage/60'
                            : c.unreadCount > 0
                            ? 'border-[#09090B]/40 bg-[#F4F4F5] dark:border-white/35 dark:bg-[#27272A]'
                            : 'border-border-subtle bg-cream hover:bg-sage/30'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-dark truncate">{c.subject}</span>
                          <div className="flex items-center gap-1 shrink-0">
                            {c.unreadCount > 0 && (
                              <Badge tone="terracotta">{c.unreadCount} new</Badge>
                            )}
                            <Badge tone={c.status === 'resolved' ? 'success' : 'olive'}>
                              {c.status}
                            </Badge>
                          </div>
                        </div>
                        <p className="mt-1 text-[11px] font-medium text-forest">
                          {c.senderProfile?.full_name || 'User'} · {c.senderProfile?.role || 'member'}
                        </p>
                        <div className="mt-0.5 flex items-center justify-between text-[10px] text-grey">
                          <span>{c.senderProfile?.email}</span>
                          <span>{new Date(c.updated_at).toLocaleString('en-IN')}</span>
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <Card padding="lg" className="lg:col-span-7 flex flex-col justify-between space-y-4">
              {!activeConv ? (
                <p className="py-12 text-center text-sm text-grey">
                  Select a user conversation to view profile context and reply.
                </p>
              ) : (
                <>
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border-subtle pb-3">
                    <div>
                      <h2 className="text-lg font-semibold text-dark">{activeConv.subject}</h2>
                      {activeConv.senderProfile && (
                        <p className="mt-0.5 text-xs text-grey">
                          From <strong className="text-dark">{activeConv.senderProfile.full_name}</strong> ({activeConv.senderProfile.email}) · Role:{' '}
                          <span className="capitalize">{activeConv.senderProfile.role}</span> · {activeConv.senderProfile.country}
                        </p>
                      )}
                    </div>
                    <div className="flex gap-2">
                      {activeConv.status !== 'resolved' ? (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            runAction(
                              {
                                action: 'update_conversation_status',
                                conversationId: activeConv.id,
                                status: 'resolved',
                              },
                              'Conversation marked resolved.'
                            )
                          }
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                          Mark Resolved
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            runAction(
                              {
                                action: 'update_conversation_status',
                                conversationId: activeConv.id,
                                status: 'open',
                              },
                              'Conversation reopened.'
                            )
                          }
                        >
                          Reopen
                        </Button>
                      )}
                    </div>
                  </div>

                  <div className="max-h-80 space-y-2.5 overflow-y-auto rounded-xl bg-cream p-4">
                    {activeConv.messages.map((m) => {
                      const isAdminMsg = m.sender_role === 'admin';
                      return (
                        <div
                          key={m.id}
                          className={`rounded-xl p-3 text-xs ${
                            isAdminMsg
                              ? 'ml-8 bg-forest text-white'
                              : 'mr-8 border border-border-subtle bg-surface text-dark'
                          }`}
                        >
                          <div className="mb-1 flex justify-between gap-2 text-[10px] opacity-80">
                            <span className="font-semibold">
                              {isAdminMsg ? `${m.sender_name} (Admin)` : m.sender_name}
                            </span>
                            <span>{new Date(m.created_at).toLocaleString('en-IN')}</span>
                          </div>
                          <p className="whitespace-pre-line">{m.body}</p>
                        </div>
                      );
                    })}
                  </div>

                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      if (!adminReplyBody.trim()) return;
                      const ok = await runAction(
                        {
                          action: 'reply_user_message',
                          conversationId: activeConv.id,
                          body: adminReplyBody,
                          markResolved: false,
                        },
                        'Reply sent to user and notification delivered.'
                      );
                      if (ok) setAdminReplyBody('');
                    }}
                    className="space-y-2"
                  >
                    <textarea
                      rows={3}
                      required
                      value={adminReplyBody}
                      onChange={(e) => setAdminReplyBody(e.target.value)}
                      placeholder="Write your official reply as LYCANOR Administration..."
                      className="w-full rounded-xl border border-border-subtle bg-surface p-3 text-sm"
                    />
                    <div className="flex flex-wrap gap-2">
                      <Button type="submit">
                        <Send className="h-3.5 w-3.5" aria-hidden="true" />
                        Send Reply
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        onClick={async () => {
                          if (!adminReplyBody.trim()) return;
                          const ok = await runAction(
                            {
                              action: 'reply_user_message',
                              conversationId: activeConv.id,
                              body: adminReplyBody,
                              markResolved: true,
                            },
                            'Reply sent and conversation marked resolved.'
                          );
                          if (ok) setAdminReplyBody('');
                        }}
                      >
                        Reply &amp; Resolve
                      </Button>
                    </div>
                  </form>
                </>
              )}
            </Card>
          </div>
        );
      })()}

      {/* USERS & COMPANIES */}
      {tab === 'users' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="space-y-3">
            <h2 className="text-base font-semibold text-dark">
              User Accounts ({data.users.length})
            </h2>
            <div className="max-h-96 space-y-2 overflow-y-auto text-xs">
              {data.users.map((u) => (
                <div key={u.id} className="rounded-xl border border-border-subtle bg-cream p-3 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <strong className="text-dark">{u.full_name}</strong> ({u.role})
                      <p className="text-grey">{u.email}</p>
                    </div>
                    <Badge tone={u.account_status === 'active' ? 'success' : 'terracotta'}>
                      {u.account_status}
                    </Badge>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        runAction(
                          { action: 'update_user_status', userId: u.id, accountStatus: 'active' },
                          'User marked active.'
                        )
                      }
                    >
                      Activate
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        runAction(
                          {
                            action: 'update_user_status',
                            userId: u.id,
                            accountStatus: 'restricted',
                          },
                          'User restricted.'
                        )
                      }
                    >
                      Restrict
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="space-y-3">
            <h2 className="text-base font-semibold text-dark">
              Companies ({data.companies.length})
            </h2>
            <div className="max-h-96 space-y-2 overflow-y-auto text-xs">
              {data.companies.map((c) => (
                <div key={c.id} className="rounded-xl border border-border-subtle bg-cream p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <strong className="text-dark">{c.company_name}</strong>
                      <p className="text-grey">
                        {c.industry} · {c.business_email}
                      </p>
                    </div>
                    <Badge tone={c.is_verified ? 'success' : 'terracotta'}>
                      {c.is_verified ? 'Verified' : 'Unverified'}
                    </Badge>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      runAction(
                        {
                          action: 'verify_company',
                          companyId: c.id,
                          isVerified: !c.is_verified,
                          accountStatus: 'active',
                        },
                        `Company verification updated.`
                      )
                    }
                  >
                    {c.is_verified ? 'Revoke Verification' : 'Verify Company'}
                  </Button>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* MANUAL PROJECT DELIVERY */}
      {tab === 'projects' && (
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card padding="lg">
              <h2 className="text-base font-semibold text-dark">
                1. Create Managed Project from Client Enquiry
              </h2>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const ok = await runAction(
                    {
                      action: 'create_project',
                      companyId: projCompanyId,
                      title: projTitle,
                      description: projDesc,
                      agreedScope: projScope,
                      deliverablesSummary: projDeliv,
                    },
                    'Project created.'
                  );
                  if (ok) {
                    setProjTitle('');
                    setProjDesc('');
                    setProjScope('');
                    setProjDeliv('');
                  }
                }}
                className="mt-3 space-y-3"
              >
                <select
                  value={projCompanyId}
                  onChange={(e) => setProjCompanyId(e.target.value)}
                  aria-label="Select company"
                  className="min-h-10 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
                >
                  {data.companies.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.company_name}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  value={projTitle}
                  onChange={(e) => setProjTitle(e.target.value)}
                  placeholder="Project title"
                  className="min-h-10 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
                />
                <textarea
                  rows={2}
                  required
                  value={projDesc}
                  onChange={(e) => setProjDesc(e.target.value)}
                  placeholder="Description"
                  className="w-full rounded-xl border border-border-subtle bg-surface p-2.5 text-sm"
                />
                <input
                  type="text"
                  required
                  value={projScope}
                  onChange={(e) => setProjScope(e.target.value)}
                  placeholder="Agreed scope"
                  className="min-h-10 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
                />
                <input
                  type="text"
                  required
                  value={projDeliv}
                  onChange={(e) => setProjDeliv(e.target.value)}
                  placeholder="Deliverables summary"
                  className="min-h-10 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
                />
                <Button type="submit" disabled={!projCompanyId}>
                  Create Confirmed Project
                </Button>
              </form>
            </Card>

            <Card padding="lg">
              <h2 className="text-base font-semibold text-dark">
                2. Manual Project-Partner Selection
              </h2>
              <p className="text-xs text-grey">
                Administrators manually select partners based on verified skills—never automated
                hiring.
              </p>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  await runAction(
                    {
                      action: 'assign_partner_manually',
                      projectId: assignProjId,
                      partnerUserId: assignPartnerId,
                      roleTitle: assignRoleTitle,
                      responsibilities: assignResp,
                      isPaid: assignPaid,
                      agreedCompensation: assignPaid ? assignComp : 0,
                    },
                    'Project partner assigned manually.'
                  );
                }}
                className="mt-3 space-y-3"
              >
                <select
                  value={assignProjId}
                  onChange={(e) => setAssignProjId(e.target.value)}
                  aria-label="Select project"
                  className="min-h-10 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
                >
                  {data.projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.title}
                    </option>
                  ))}
                </select>
                <select
                  value={assignPartnerId}
                  onChange={(e) => setAssignPartnerId(e.target.value)}
                  aria-label="Select verified learner partner"
                  className="min-h-10 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
                >
                  {learners.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.full_name} — Verified: {(l.verified_skills || []).join(', ') || 'None yet'}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  value={assignRoleTitle}
                  onChange={(e) => setAssignRoleTitle(e.target.value)}
                  placeholder="Role title (e.g. Frontend Partner)"
                  className="min-h-10 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
                />
                <textarea
                  rows={2}
                  required
                  value={assignResp}
                  onChange={(e) => setAssignResp(e.target.value)}
                  placeholder="Responsibilities & deliverables..."
                  className="w-full rounded-xl border border-border-subtle bg-surface p-2.5 text-sm"
                />
                <div className="flex items-center gap-3 text-xs">
                  <label className="flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      checked={assignPaid}
                      onChange={(e) => setAssignPaid(e.target.checked)}
                    />
                    Paid assignment
                  </label>
                  {assignPaid && (
                    <input
                      type="number"
                      min={0}
                      value={assignComp}
                      onChange={(e) => setAssignComp(Number(e.target.value) || 0)}
                      className="min-h-9 w-32 rounded-lg border border-border-subtle bg-surface px-2.5"
                    />
                  )}
                </div>
                <Button type="submit" disabled={!assignProjId || !assignPartnerId}>
                  Assign Partner Manually
                </Button>
              </form>
            </Card>
          </div>

          <Card>
            <h2 className="text-base font-semibold text-dark">
              Service Enquiries ({data.enquiries.length}) &amp; Active Projects ({data.projects.length})
            </h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 text-xs">
              {data.enquiries.map((eq) => (
                <div key={eq.id} className="rounded-xl bg-cream p-3 border border-border-subtle">
                  <div className="flex justify-between">
                    <strong>{eq.project_title}</strong>
                    <Badge tone="neutral">{eq.status}</Badge>
                  </div>
                  <p className="text-grey">
                    {eq.company_name} · {eq.budget_range}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* OPPORTUNITIES & EXPRESSIONS OF INTEREST */}
      {tab === 'opportunities' && (
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card padding="lg">
              <h2 className="text-base font-semibold text-dark">
                Publish Curated Opportunity (Project / Internship / Role)
              </h2>
              <p className="text-xs text-grey">
                Only opportunities marked published appear on learners&apos; Opportunities page.
                Company names stay confidential unless you include them intentionally.
              </p>
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const ok = await runAction(
                    {
                      action: 'create_opportunity',
                      companyId: projCompanyId || null,
                      title: oppTitle,
                      opportunityType: oppType,
                      description: oppDesc,
                      requiredSkills: oppSkills
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                      eligibilityCriteria: oppEligibility,
                      isPublishedToLearners: oppPublish,
                    },
                    'Opportunity created.'
                  );
                  if (ok) {
                    setOppTitle('');
                    setOppDesc('');
                    setOppSkills('');
                  }
                }}
                className="mt-3 space-y-3"
              >
                <div className="grid gap-2 sm:grid-cols-2">
                  <input
                    type="text"
                    required
                    value={oppTitle}
                    onChange={(e) => setOppTitle(e.target.value)}
                    placeholder="Opportunity title"
                    className="min-h-10 rounded-xl border border-border-subtle bg-surface px-3 text-sm"
                  />
                  <select
                    value={oppType}
                    onChange={(e) => setOppType(e.target.value as typeof oppType)}
                    className="min-h-10 rounded-xl border border-border-subtle bg-surface px-3 text-sm"
                  >
                    <option value="project">Managed Project</option>
                    <option value="internship">Internship</option>
                    <option value="job">Job Opportunity</option>
                  </select>
                </div>
                <textarea
                  rows={3}
                  required
                  value={oppDesc}
                  onChange={(e) => setOppDesc(e.target.value)}
                  placeholder="Scope, goals, and deliverables..."
                  className="w-full rounded-xl border border-border-subtle bg-surface p-3 text-sm"
                />
                <input
                  type="text"
                  value={oppSkills}
                  onChange={(e) => setOppSkills(e.target.value)}
                  placeholder="Required skills (comma-separated)"
                  className="min-h-10 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
                />
                <input
                  type="text"
                  required
                  value={oppEligibility}
                  onChange={(e) => setOppEligibility(e.target.value)}
                  placeholder="Eligibility criteria"
                  className="min-h-10 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
                />
                <label className="flex items-center gap-2 text-xs text-dark cursor-pointer">
                  <input
                    type="checkbox"
                    checked={oppPublish}
                    onChange={(e) => setOppPublish(e.target.checked)}
                    className="h-4 w-4 accent-forest"
                  />
                  Publish to eligible learners immediately
                </label>
                <Button type="submit">Create Opportunity</Button>
              </form>
            </Card>

            <Card padding="lg" className="space-y-3">
              <h2 className="text-base font-semibold text-dark">
                Expressions of Interest ({(data.opportunityInterests || []).length})
              </h2>
              <div className="max-h-96 space-y-2 overflow-y-auto text-xs">
                {(data.opportunityInterests || []).map((ei) => (
                  <div key={ei.id} className="rounded-xl bg-cream p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <strong>{ei.profiles?.full_name || 'Learner'}</strong>
                      <Badge tone="olive">{ei.status}</Badge>
                    </div>
                    <p className="font-medium text-forest">{ei.opportunities?.title}</p>
                    <p className="text-grey line-clamp-2">{ei.statement}</p>
                    <div className="flex flex-wrap gap-1.5">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          runAction(
                            {
                              action: 'review_opportunity_interest',
                              interestId: ei.id,
                              userId: ei.user_id,
                              status: 'shortlisted',
                            },
                            'Candidate shortlisted.'
                          )
                        }
                      >
                        Shortlist
                      </Button>
                      <Button
                        size="sm"
                        onClick={() =>
                          runAction(
                            {
                              action: 'review_opportunity_interest',
                              interestId: ei.id,
                              userId: ei.user_id,
                              status: 'assigned',
                            },
                            'Candidate marked assigned.'
                          )
                        }
                      >
                        Assign
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() =>
                          runAction(
                            {
                              action: 'review_opportunity_interest',
                              interestId: ei.id,
                              userId: ei.user_id,
                              status: 'declined',
                            },
                            'Interest declined.'
                          )
                        }
                      >
                        Decline
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <Card>
            <h2 className="text-base font-semibold text-dark">
              All Opportunities ({(data.opportunities || []).length})
            </h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2 text-xs">
              {(data.opportunities || []).map((o) => (
                <div key={o.id} className="flex items-center justify-between rounded-xl bg-cream p-3">
                  <div>
                    <strong className="text-dark">{o.title}</strong>
                    <p className="text-grey">
                      {o.opportunity_type} · {o.is_published_to_learners ? 'Visible to learners' : 'Hidden draft'}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      runAction(
                        {
                          action: 'toggle_opportunity_publish',
                          opportunityId: o.id,
                          isPublishedToLearners: !o.is_published_to_learners,
                          status: !o.is_published_to_learners ? 'open' : 'draft',
                        },
                        'Opportunity visibility updated.'
                      )
                    }
                  >
                    {o.is_published_to_learners ? 'Unpublish' : 'Publish'}
                  </Button>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* FINANCIALS */}
      {tab === 'finance' && (
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <h2 className="text-base font-semibold text-dark">
              Client Invoices ({data.invoices.length})
            </h2>
            <ul className="mt-3 space-y-2 text-xs">
              {data.invoices.map((i) => (
                <li key={i.id} className="flex justify-between rounded-xl bg-cream p-3">
                  <span>
                    <strong>{i.invoice_number}</strong> · {i.currency} {i.amount}
                  </span>
                  <Badge tone={i.status === 'paid' ? 'success' : 'terracotta'}>{i.status}</Badge>
                </li>
              ))}
            </ul>
          </Card>
          <Card>
            <h2 className="text-base font-semibold text-dark">
              Partner Compensation ({data.compensation.length})
            </h2>
            <ul className="mt-3 space-y-2 text-xs">
              {data.compensation.map((c) => (
                <li
                  key={c.id}
                  className="flex items-center justify-between rounded-xl bg-cream p-3"
                >
                  <span>
                    <strong>{c.company_projects?.title || 'Project'}</strong> · {c.currency}{' '}
                    {c.amount}
                  </span>
                  {c.status !== 'paid' ? (
                    <Button
                      size="sm"
                      onClick={() =>
                        runAction(
                          { action: 'mark_compensation_paid', compensationId: c.id },
                          'Partner payout marked paid.'
                        )
                      }
                    >
                      Mark Paid
                    </Button>
                  ) : (
                    <Badge tone="success">paid</Badge>
                  )}
                </li>
              ))}
            </ul>
          </Card>
        </div>
      )}

      {/* LEARNING & SUBMISSIONS */}
      {tab === 'learning' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <h2 className="text-base font-semibold text-dark">Add New Learning Path</h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const ok = await runAction(
                  {
                    action: 'create_learning_path',
                    title: lpTitle,
                    category: lpCategory,
                    description: lpDesc,
                    estimatedHours: 40,
                  },
                  'New learning path created.'
                );
                if (ok) {
                  setLpTitle('');
                  setLpCategory('');
                  setLpDesc('');
                }
              }}
              className="mt-3 space-y-3"
            >
              <input
                type="text"
                required
                value={lpTitle}
                onChange={(e) => setLpTitle(e.target.value)}
                placeholder="Path title"
                className="min-h-10 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
              />
              <input
                type="text"
                required
                value={lpCategory}
                onChange={(e) => setLpCategory(e.target.value)}
                placeholder="Category name"
                className="min-h-10 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
              />
              <textarea
                rows={3}
                required
                value={lpDesc}
                onChange={(e) => setLpDesc(e.target.value)}
                placeholder="Roadmap overview..."
                className="w-full rounded-xl border border-border-subtle bg-surface p-3 text-sm"
              />
              <Button type="submit">Create Learning Path</Button>
            </form>
          </Card>

          <Card>
            <h2 className="text-base font-semibold text-dark">
              Learner Submissions Review ({data.submissions.length})
            </h2>
            <div className="mt-3 space-y-2 text-xs">
              {data.submissions.map((s) => (
                <div key={s.id} className="rounded-xl bg-cream p-3 space-y-2">
                  <div className="flex justify-between">
                    <strong>{s.assignments?.title || 'Assignment'}</strong>
                    <Badge tone="olive">{s.status}</Badge>
                  </div>
                  <p className="text-grey line-clamp-2">{s.written_explanation}</p>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={() =>
                        runAction(
                          {
                            action: 'review_learner_submission',
                            submissionId: s.id,
                            status: 'approved',
                            reviewNotes: 'Approved by LYCANOR quality review.',
                            verifiedSkillToAward: s.assignments?.title || 'Verified Build',
                          },
                          'Submission approved and verified skill awarded.'
                        )
                      }
                    >
                      Approve &amp; Verify
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        runAction(
                          {
                            action: 'review_learner_submission',
                            submissionId: s.id,
                            status: 'revision_requested',
                            reviewNotes: 'Please strengthen documentation and edge-case tests.',
                          },
                          'Revision requested.'
                        )
                      }
                    >
                      Request Revision
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            <h3 className="pt-4 text-sm font-semibold text-dark">
              Final Capstone Projects ({(data.finalProjects || []).length})
            </h3>
            <div className="mt-2 space-y-2 text-xs">
              {(data.finalProjects || []).map((fp) => (
                <div key={fp.id} className="rounded-xl bg-cream p-3 space-y-2">
                  <div className="flex justify-between gap-2">
                    <div>
                      <strong className="text-dark">{fp.title}</strong>
                      <p className="text-grey">
                        {fp.profiles?.full_name || 'Learner'} · {fp.learning_paths?.title || 'Path'}
                      </p>
                    </div>
                    <Badge tone={fp.status === 'approved' ? 'success' : 'olive'}>{fp.status}</Badge>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      onClick={() =>
                        runAction(
                          {
                            action: 'review_final_project',
                            finalProjectId: fp.id,
                            status: 'approved',
                            verifiedSkillToAward: fp.tech_stack?.[0] || fp.title,
                          },
                          'Final project approved & learner notified.'
                        )
                      }
                    >
                      Approve Capstone
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        runAction(
                          {
                            action: 'review_final_project',
                            finalProjectId: fp.id,
                            status: 'revision_requested',
                          },
                          'Revision requested on final project.'
                        )
                      }
                    >
                      Request Revision
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* COMMUNITY & SUPPORT TICKETS */}
      {tab === 'community' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="space-y-4">
            <h2 className="text-base font-semibold text-dark">Publish Official Announcement</h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const ok = await runAction(
                  { action: 'publish_announcement', caption: announceText },
                  'Official announcement published.'
                );
                if (ok) setAnnounceText('');
              }}
              className="space-y-3"
            >
              <textarea
                rows={3}
                required
                value={announceText}
                onChange={(e) => setAnnounceText(e.target.value)}
                placeholder="Write an official LYCANOR announcement..."
                className="w-full rounded-xl border border-border-subtle bg-surface p-3 text-sm"
              />
              <Button type="submit">Publish Announcement</Button>
            </form>

            <h3 className="pt-3 text-sm font-semibold text-dark">
              Moderation Reports ({data.reports.length})
            </h3>
            <div className="space-y-2 text-xs">
              {data.reports.map((r) => (
                <div key={r.id} className="rounded-xl bg-cream p-3 space-y-2">
                  <div className="flex justify-between">
                    <strong>{r.reason}</strong>
                    <Badge tone="neutral">{r.status}</Badge>
                  </div>
                  <p className="text-grey line-clamp-1">{r.posts?.caption}</p>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() =>
                        runAction(
                          {
                            action: 'moderate_report',
                            reportId: r.id,
                            decision: 'action_taken',
                            postId: r.post_id,
                          },
                          'Reported post removed.'
                        )
                      }
                    >
                      Remove Post
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        runAction(
                          { action: 'moderate_report', reportId: r.id, decision: 'dismissed' },
                          'Report dismissed.'
                        )
                      }
                    >
                      Dismiss
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="space-y-3">
            <h2 className="text-base font-semibold text-dark">
              Support Tickets ({data.tickets.length})
            </h2>
            <div className="space-y-2 text-xs">
              {data.tickets.map((t) => (
                <div key={t.id} className="rounded-xl bg-cream p-3 space-y-2">
                  <div className="flex justify-between">
                    <strong>{t.subject}</strong>
                    <Badge tone="olive">{t.status}</Badge>
                  </div>
                  <p className="text-grey">{t.description}</p>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={ticketReplyMap[t.id] || ''}
                      onChange={(e) =>
                        setTicketReplyMap((prev) => ({ ...prev, [t.id]: e.target.value }))
                      }
                      placeholder="Write admin reply..."
                      className="min-h-9 flex-1 rounded-lg border border-border-subtle bg-surface px-2.5"
                    />
                    <Button
                      size="sm"
                      onClick={() =>
                        runAction(
                          {
                            action: 'reply_support_ticket',
                            ticketId: t.id,
                            status: 'resolved',
                            replyBody: ticketReplyMap[t.id] || 'Resolved by LYCANOR Support.',
                          },
                          'Ticket reply sent.'
                        )
                      }
                    >
                      Reply &amp; Resolve
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            <h3 className="pt-4 text-sm font-semibold text-dark">
              Final Capstone Projects ({(data.finalProjects || []).length})
            </h3>
            <div className="mt-2 space-y-2 text-xs">
              {(data.finalProjects || []).map((fp) => (
                <div key={fp.id} className="rounded-xl bg-cream p-3 space-y-2">
                  <div className="flex justify-between gap-2">
                    <div>
                      <strong className="text-dark">{fp.title}</strong>
                      <p className="text-grey">
                        {fp.profiles?.full_name || 'Learner'} · {fp.learning_paths?.title || 'Path'}
                      </p>
                    </div>
                    <Badge tone={fp.status === 'approved' ? 'success' : 'olive'}>{fp.status}</Badge>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      onClick={() =>
                        runAction(
                          {
                            action: 'review_final_project',
                            finalProjectId: fp.id,
                            status: 'approved',
                            verifiedSkillToAward: fp.tech_stack?.[0] || fp.title,
                          },
                          'Final project approved & learner notified.'
                        )
                      }
                    >
                      Approve Capstone
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        runAction(
                          {
                            action: 'review_final_project',
                            finalProjectId: fp.id,
                            status: 'revision_requested',
                          },
                          'Revision requested on final project.'
                        )
                      }
                    >
                      Request Revision
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* AUDIT LOGS */}
      {tab === 'audit' && (
        <Card>
          <h2 className="text-base font-semibold text-dark">
            Security &amp; Administrative Audit Logs ({data.auditLogs.length})
          </h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-border-subtle text-grey">
                  <th className="py-2 pr-4">Action</th>
                  <th className="py-2 pr-4">Entity</th>
                  <th className="py-2">Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {data.auditLogs.map((log) => (
                  <tr key={log.id} className="border-b border-border-subtle/50">
                    <td className="py-2 pr-4 font-mono text-dark">{log.action}</td>
                    <td className="py-2 pr-4 text-grey">{log.entity_type}</td>
                    <td className="py-2 text-grey">
                      {new Date(log.created_at).toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
