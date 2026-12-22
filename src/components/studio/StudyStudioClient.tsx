'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BookMarked,
  FileText,
  FolderOpen,
  RotateCw,
  Search,
  Send,
  Sparkles,
  Trash2,
  Video,
} from 'lucide-react';
import { LycaMascot } from '@/components/brand/LycaMascot';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}

interface DocumentSummary {
  id: string;
  title: string;
  short_summary: string;
  detailed_summary: string;
  key_concepts: string[];
  definitions: { term: string; definition: string }[];
  revision_notes: string;
  practice_questions: { question: string; answer: string }[];
  flashcards: { front: string; back: string }[];
  created_at: string;
}

interface VideoSummary {
  id: string;
  title: string;
  source_type: string;
  source_url: string | null;
  summary: string;
  timestamps: { time: string; label: string }[];
  key_concepts: string[];
  revision_notes: string;
  practice_questions: { question: string; answer: string }[];
  created_at: string;
}

interface PersonalNote {
  id: string;
  folder_name: string;
  topic_tag: string | null;
  title: string;
  content: string;
  is_bookmarked: boolean;
  next_review_date: string | null;
  repetition_interval_days: number;
}

export function StudyStudioClient({
  aiConfigured,
  aiProvider,
}: {
  aiConfigured: boolean;
  aiProvider: string;
}) {
  const [tab, setTab] = useState<'lyca' | 'notes' | 'video' | 'library'>('lyca');
  const [statusMsg, setStatusMsg] = useState<{
    tone: 'success' | 'error' | 'warning';
    text: string;
  } | null>(null);

  // Lyca state
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [language, setLanguage] = useState('English');
  const [promptInput, setPromptInput] = useState('');
  const [contextInput, setContextInput] = useState('');
  const [askingLyca, setAskingLyca] = useState(false);

  // Notes summariser state
  const [noteTitle, setNoteTitle] = useState('');
  const [noteFolder, setNoteFolder] = useState('General');
  const [noteTag, setNoteTag] = useState('');
  const [noteFile, setNoteFile] = useState<File | null>(null);
  const [pastedNotes, setPastedNotes] = useState('');
  const [summarisingNotes, setSummarisingNotes] = useState(false);

  // Video summariser state
  const [vidTitle, setVidTitle] = useState('');
  const [vidSourceType, setVidSourceType] = useState<'link' | 'transcript' | 'upload' | 'audio'>(
    'link'
  );
  const [vidUrl, setVidUrl] = useState('');
  const [vidTranscript, setVidTranscript] = useState('');
  const [summarisingVideo, setSummarisingVideo] = useState(false);

  // Library & Revision state
  const [docSummaries, setDocSummaries] = useState<DocumentSummary[]>([]);
  const [videoSummaries, setVideoSummaries] = useState<VideoSummary[]>([]);
  const [personalNotes, setPersonalNotes] = useState<PersonalNote[]>([]);
  const [librarySearch, setLibrarySearch] = useState('');
  const [newNoteTitle, setNewNoteTitle] = useState('');
  const [newNoteFolder, setNewNoteFolder] = useState('General');
  const [newNoteContent, setNewNoteContent] = useState('');
  const [flippedCards, setFlippedCards] = useState<Record<string, boolean>>({});

  const loadLibrary = useCallback(async () => {
    const [lycaRes, libRes] = await Promise.all([
      fetch('/api/studio/lyca'),
      fetch('/api/studio/library'),
    ]);
    if (lycaRes.ok) {
      const lycaJson = (await lycaRes.json()) as {
        conversations?: { id: string; messages: ChatMessage[] }[];
      };
      const first = lycaJson.conversations?.[0];
      if (first) {
        setConversationId(first.id);
        setMessages(first.messages || []);
      }
    }
    if (libRes.ok) {
      const libJson = (await libRes.json()) as {
        documentSummaries?: DocumentSummary[];
        videoSummaries?: VideoSummary[];
        personalNotes?: PersonalNote[];
      };
      setDocSummaries(libJson.documentSummaries || []);
      setVideoSummaries(libJson.videoSummaries || []);
      setPersonalNotes(libJson.personalNotes || []);
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) void loadLibrary();
    });
    return () => {
      active = false;
    };
  }, [loadLibrary]);

  const handleAskLyca = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promptInput.trim()) return;
    setAskingLyca(true);
    setStatusMsg(null);
    try {
      const res = await fetch('/api/studio/lyca', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conversationId,
          message: promptInput,
          language,
          contextSnippet: contextInput || undefined,
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        error?: string;
        conversationId?: string;
        messages?: ChatMessage[];
      };
      if (!res.ok || !json.ok) {
        setStatusMsg({ tone: 'error', text: json.error || 'Lyca could not respond.' });
        return;
      }
      setConversationId(json.conversationId || conversationId);
      setMessages(json.messages || []);
      setPromptInput('');
    } finally {
      setAskingLyca(false);
    }
  };

  const handleSummariseNotes = async (e: React.FormEvent) => {
    e.preventDefault();
    setSummarisingNotes(true);
    setStatusMsg(null);
    try {
      const fd = new FormData();
      fd.append('title', noteTitle || 'Study Document');
      fd.append('folderName', noteFolder);
      fd.append('topicTag', noteTag);
      fd.append('pastedText', pastedNotes);
      if (noteFile) fd.append('file', noteFile);

      const res = await fetch('/api/studio/summarize-notes', { method: 'POST', body: fd });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setStatusMsg({ tone: 'error', text: json.error || 'Notes summarisation failed.' });
        return;
      }
      setNoteTitle('');
      setNoteFile(null);
      setPastedNotes('');
      setStatusMsg({ tone: 'success', text: 'Notes summarised and saved to your Study Library.' });
      await loadLibrary();
    } finally {
      setSummarisingNotes(false);
    }
  };

  const handleSummariseVideo = async (e: React.FormEvent) => {
    e.preventDefault();
    setSummarisingVideo(true);
    setStatusMsg(null);
    try {
      const res = await fetch('/api/studio/summarize-video', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: vidTitle,
          sourceType: vidSourceType,
          sourceUrl: vidUrl,
          transcriptText: vidTranscript,
        }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setStatusMsg({ tone: 'error', text: json.error || 'Video summarisation failed.' });
        return;
      }
      setVidTitle('');
      setVidUrl('');
      setVidTranscript('');
      setStatusMsg({ tone: 'success', text: 'Video summary & timestamps saved.' });
      await loadLibrary();
    } finally {
      setSummarisingVideo(false);
    }
  };

  const handleSavePersonalNote = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/studio/library', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'save_note',
        title: newNoteTitle,
        folderName: newNoteFolder,
        content: newNoteContent,
        isBookmarked: true,
      }),
    });
    if (res.ok) {
      setNewNoteTitle('');
      setNewNoteContent('');
      setStatusMsg({ tone: 'success', text: 'Personal note saved with spaced repetition.' });
      await loadLibrary();
    }
  };

  const handleMarkReviewed = async (note: PersonalNote) => {
    const res = await fetch('/api/studio/library', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'mark_reviewed',
        noteId: note.id,
        currentIntervalDays: note.repetition_interval_days,
      }),
    });
    if (res.ok) await loadLibrary();
  };

  const handleDeleteLibraryItem = async (type: string, id: string) => {
    const res = await fetch(`/api/studio/library?type=${type}&id=${id}`, { method: 'DELETE' });
    if (res.ok) await loadLibrary();
  };

  const allFlashcards = useMemo(
    () =>
      docSummaries.flatMap((d) =>
        (d.flashcards || []).map((fc, idx) => ({
          id: `${d.id}-${idx}`,
          source: d.title,
          front: fc.front,
          back: fc.back,
        }))
      ),
    [docSummaries]
  );

  const filteredNotes = useMemo(() => {
    const q = librarySearch.trim().toLowerCase();
    if (!q) return personalNotes;
    return personalNotes.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q) ||
        n.folder_name.toLowerCase().includes(q)
    );
  }, [librarySearch, personalNotes]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-border-subtle pb-6 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <LycaMascot size={56} />
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-dark">LYCANOR Study Studio</h1>
              <Badge tone={aiConfigured ? 'success' : 'terracotta'}>
                {aiConfigured ? `AI Active (${aiProvider})` : 'AI Key Required'}
              </Badge>
            </div>
            <p className="text-sm text-grey">
              Learn with Lyca, summarise notes and lecture videos, and organise your personal
              revision library.
            </p>
          </div>
        </div>
      </div>

      {!aiConfigured && (
        <Alert tone="warning" title="AI Provider Configuration Required">
          Server-side AI features (Lyca assistant, Notes summarisation, and Video summarisation)
          require <code>AI_API_KEY</code> and <code>AI_PROVIDER</code> in <code>.env.local</code>.
          Your Personal Study Library, folders, and spaced-repetition notes work right away.
        </Alert>
      )}

      {statusMsg && <Alert tone={statusMsg.tone}>{statusMsg.text}</Alert>}

      {/* Tab Navigation */}
      <div role="tablist" aria-label="Study Studio workspaces" className="flex flex-wrap gap-2">
        {[
          { id: 'lyca' as const, label: 'Ask Lyca', icon: Sparkles },
          { id: 'notes' as const, label: 'Notes Summariser', icon: FileText },
          { id: 'video' as const, label: 'Video Summariser', icon: Video },
          { id: 'library' as const, label: 'Personal Library & Flashcards', icon: BookMarked },
        ].map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(t.id)}
              className={`inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 text-sm font-medium cursor-pointer ${
                active
                  ? 'border-forest bg-forest text-white'
                  : 'border-border-subtle bg-surface text-dark hover:bg-sage/60'
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: LYCA ASSISTANT */}
      {tab === 'lyca' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <Card padding="lg" className="lg:col-span-8 flex flex-col justify-between space-y-4">
            <div className="flex items-center justify-between border-b border-border-subtle pb-3">
              <div className="flex items-center gap-2.5">
                <LycaMascot size={34} />
                <div>
                  <h2 className="text-base font-semibold text-dark">Lyca — Guided Study Chat</h2>
                  <p className="text-xs text-grey">
                    Explains concepts, debugs errors, and guides independent problem solving.
                  </p>
                </div>
              </div>
              <div>
                <label htmlFor="lyca-lang" className="visually-hidden">
                  Preferred response language
                </label>
                <select
                  id="lyca-lang"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="min-h-9 rounded-lg border border-border-subtle bg-surface px-2.5 text-xs"
                >
                  <option value="English">English</option>
                  <option value="Hindi">Hindi</option>
                  <option value="Tamil">Tamil</option>
                  <option value="Telugu">Telugu</option>
                  <option value="Kannada">Kannada</option>
                  <option value="Spanish">Spanish</option>
                </select>
              </div>
            </div>

            <div className="max-h-96 min-h-56 space-y-3 overflow-y-auto rounded-xl bg-cream p-4">
              {messages.length === 0 ? (
                <p className="text-sm text-grey">
                  Hi! I&apos;m Lyca. Ask me to break down a tough concept, explain a programming
                  error, suggest practice exercises, or walk through your uploaded notes.
                </p>
              ) : (
                messages.map((m, idx) => (
                  <div
                    key={idx}
                    className={`rounded-xl p-3 text-sm ${
                      m.role === 'user'
                        ? 'ml-8 bg-forest text-white'
                        : 'mr-8 border border-border-subtle bg-surface text-dark'
                    }`}
                  >
                    <p className="text-[11px] font-semibold opacity-75">
                      {m.role === 'user' ? 'You' : 'Lyca'}
                    </p>
                    <p className="mt-1 whitespace-pre-line">{m.content}</p>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handleAskLyca} className="space-y-3">
              <div>
                <label htmlFor="lyca-context" className="block text-xs font-medium text-grey">
                  Optional code snippet or notes excerpt for context
                </label>
                <textarea
                  id="lyca-context"
                  rows={2}
                  value={contextInput}
                  onChange={(e) => setContextInput(e.target.value)}
                  placeholder="Paste an error message or notes excerpt here..."
                  className="mt-1 w-full rounded-xl border border-border-subtle bg-surface p-2.5 text-xs"
                />
              </div>
              <div className="flex gap-2">
                <label htmlFor="lyca-prompt" className="visually-hidden">
                  Question for Lyca
                </label>
                <input
                  id="lyca-prompt"
                  type="text"
                  required
                  value={promptInput}
                  onChange={(e) => setPromptInput(e.target.value)}
                  placeholder="Ask Lyca a concept question or ask for a practice exercise..."
                  className="min-h-12 flex-1 rounded-xl border border-border-subtle bg-surface px-3.5 text-sm"
                />
                <Button type="submit" loading={askingLyca}>
                  <Send className="h-4 w-4" aria-hidden="true" />
                  Ask
                </Button>
              </div>
            </form>
          </Card>

          <Card className="lg:col-span-4 space-y-3">
            <h3 className="text-sm font-semibold text-dark">Suggested Study Prompts</h3>
            {[
              'Explain PostgreSQL Row-Level Security with a real-world analogy.',
              'Why am I getting a hydration mismatch in React? Walk me through debugging it.',
              'Give me 3 progressive practice exercises to master Python dictionaries.',
              'Help me plan a weekend mini-project combining HTML, CSS Grid, and Fetch API.',
            ].map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => setPromptInput(sample)}
                className="w-full rounded-xl border border-border-subtle bg-cream p-3 text-left text-xs text-dark hover:bg-sage/60 cursor-pointer"
              >
                {sample}
              </button>
            ))}
          </Card>
        </div>
      )}

      {/* TAB 2: NOTES SUMMARISER */}
      {tab === 'notes' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <Card padding="lg" className="lg:col-span-5">
            <h2 className="text-lg font-semibold text-dark">Upload &amp; Summarise Notes</h2>
            <p className="mt-1 text-xs text-grey">
              Supports PDF, DOCX, TXT, and Markdown (max 25 MB), or pasted study material.
            </p>
            <form onSubmit={handleSummariseNotes} className="mt-4 space-y-4">
              <div>
                <label htmlFor="doc-title" className="block text-sm font-medium text-dark">
                  Title
                </label>
                <input
                  id="doc-title"
                  type="text"
                  required
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  placeholder="e.g. Operating Systems — Deadlocks"
                  className="mt-1 min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="doc-folder" className="block text-xs font-medium text-grey">
                    Folder
                  </label>
                  <input
                    id="doc-folder"
                    type="text"
                    value={noteFolder}
                    onChange={(e) => setNoteFolder(e.target.value)}
                    className="mt-1 min-h-10 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="doc-tag" className="block text-xs font-medium text-grey">
                    Topic tag
                  </label>
                  <input
                    id="doc-tag"
                    type="text"
                    value={noteTag}
                    onChange={(e) => setNoteTag(e.target.value)}
                    className="mt-1 min-h-10 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="doc-file" className="block text-xs font-medium text-grey">
                  Upload PDF / DOCX / TXT / MD
                </label>
                <input
                  id="doc-file"
                  type="file"
                  accept=".pdf,.docx,.txt,.md,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain,text/markdown"
                  onChange={(e) => setNoteFile(e.target.files?.[0] || null)}
                  className="mt-1 block w-full text-xs text-dark"
                />
              </div>
              <div>
                <label htmlFor="doc-paste" className="block text-xs font-medium text-grey">
                  Or paste notes text
                </label>
                <textarea
                  id="doc-paste"
                  rows={5}
                  value={pastedNotes}
                  onChange={(e) => setPastedNotes(e.target.value)}
                  placeholder="Paste lecture notes or textbook excerpts..."
                  className="mt-1 w-full rounded-xl border border-border-subtle bg-surface p-3 text-sm"
                />
              </div>
              <Button type="submit" loading={summarisingNotes} className="w-full">
                Generate Summaries, Definitions &amp; Flashcards
              </Button>
            </form>
          </Card>

          <div className="space-y-4 lg:col-span-7">
            <h2 className="text-lg font-semibold text-dark">
              Saved Document Summaries ({docSummaries.length})
            </h2>
            {docSummaries.length === 0 ? (
              <Card>
                <p className="text-sm text-grey">
                  No document summaries saved yet. Upload a study file or paste notes to generate
                  structured revision packages.
                </p>
              </Card>
            ) : (
              docSummaries.map((ds) => (
                <Card key={ds.id} className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base font-semibold text-dark">{ds.title}</h3>
                    <button
                      type="button"
                      onClick={() => handleDeleteLibraryItem('doc_summary', ds.id)}
                      aria-label="Delete summary"
                      className="text-grey hover:text-dark cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                  <p className="text-xs font-semibold text-olive">Short Summary</p>
                  <p className="text-sm text-dark">{ds.short_summary}</p>
                  <p className="text-xs font-semibold text-olive">Detailed Summary</p>
                  <p className="text-xs text-grey whitespace-pre-line">{ds.detailed_summary}</p>
                  {ds.key_concepts.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {ds.key_concepts.map((kc) => (
                        <Badge key={kc} tone="neutral">
                          {kc}
                        </Badge>
                      ))}
                    </div>
                  )}
                  {ds.practice_questions.length > 0 && (
                    <div className="rounded-xl bg-cream p-3 text-xs space-y-1.5">
                      <p className="font-semibold text-dark">Practice Questions:</p>
                      {ds.practice_questions.map((pq, i) => (
                        <p key={i} className="text-dark">
                          <strong>Q{i + 1}:</strong> {pq.question} —{' '}
                          <span className="text-grey">{pq.answer}</span>
                        </p>
                      ))}
                    </div>
                  )}
                </Card>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 3: VIDEO SUMMARISER */}
      {tab === 'video' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <Card padding="lg" className="lg:col-span-5">
            <h2 className="text-lg font-semibold text-dark">Video &amp; Lecture Summariser</h2>
            <p className="mt-1 text-xs text-grey">
              Learn from whichever instructor you prefer. Provide a transcript, accessible link, or
              uploaded media notes. LYCANOR respects platform permissions and access controls.
            </p>
            <form onSubmit={handleSummariseVideo} className="mt-4 space-y-4">
              <div>
                <label htmlFor="vid-title" className="block text-sm font-medium text-dark">
                  Video / Lecture Title
                </label>
                <input
                  id="vid-title"
                  type="text"
                  required
                  value={vidTitle}
                  onChange={(e) => setVidTitle(e.target.value)}
                  className="mt-1 min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
                />
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="vid-type" className="block text-xs font-medium text-grey">
                    Input Type
                  </label>
                  <select
                    id="vid-type"
                    value={vidSourceType}
                    onChange={(e) =>
                      setVidSourceType(
                        e.target.value as 'link' | 'transcript' | 'upload' | 'audio'
                      )
                    }
                    className="mt-1 min-h-10 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
                  >
                    <option value="link">Accessible Video Link + Transcript</option>
                    <option value="transcript">Transcript Text</option>
                    <option value="upload">Uploaded Video Notes</option>
                    <option value="audio">Audio Lecture Transcript</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="vid-url" className="block text-xs font-medium text-grey">
                    Accessible Link (optional)
                  </label>
                  <input
                    id="vid-url"
                    type="url"
                    value={vidUrl}
                    onChange={(e) => setVidUrl(e.target.value)}
                    placeholder="https://..."
                    className="mt-1 min-h-10 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="vid-transcript" className="block text-xs font-medium text-grey">
                  Transcript / Timestamped Captions
                </label>
                <textarea
                  id="vid-transcript"
                  rows={6}
                  required
                  minLength={30}
                  value={vidTranscript}
                  onChange={(e) => setVidTranscript(e.target.value)}
                  placeholder="Paste the lecture transcript or timestamped captions..."
                  className="mt-1 w-full rounded-xl border border-border-subtle bg-surface p-3 text-sm"
                />
              </div>
              <Button type="submit" loading={summarisingVideo} className="w-full">
                Summarise Video &amp; Extract Timestamps
              </Button>
            </form>
          </Card>

          <div className="space-y-4 lg:col-span-7">
            <h2 className="text-lg font-semibold text-dark">
              Video Summaries ({videoSummaries.length})
            </h2>
            {videoSummaries.length === 0 ? (
              <Card>
                <p className="text-sm text-grey">No video summaries saved yet.</p>
              </Card>
            ) : (
              videoSummaries.map((vs) => (
                <Card key={vs.id} className="space-y-3">
                  <div className="flex items-start justify-between">
                    <h3 className="text-base font-semibold text-dark">{vs.title}</h3>
                    <button
                      type="button"
                      onClick={() => handleDeleteLibraryItem('video_summary', vs.id)}
                      aria-label="Delete video summary"
                      className="text-grey hover:text-dark cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                  <p className="text-sm text-dark">{vs.summary}</p>
                  {vs.timestamps.length > 0 && (
                    <div className="rounded-xl bg-cream p-3 text-xs space-y-1">
                      <p className="font-semibold text-olive">Important Timestamps</p>
                      {vs.timestamps.map((ts, i) => (
                        <p key={i}>
                          <strong className="font-mono text-forest">{ts.time}</strong> — {ts.label}
                        </p>
                      ))}
                    </div>
                  )}
                </Card>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 4: PERSONAL LIBRARY, FLASHCARDS & SPACED REPETITION */}
      {tab === 'library' && (
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-12">
            <Card className="lg:col-span-5 space-y-4">
              <h2 className="text-base font-semibold text-dark">Add Personal Revision Note</h2>
              <form onSubmit={handleSavePersonalNote} className="space-y-3">
                <input
                  type="text"
                  required
                  value={newNoteTitle}
                  onChange={(e) => setNewNoteTitle(e.target.value)}
                  placeholder="Note title"
                  aria-label="Note title"
                  className="min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
                />
                <input
                  type="text"
                  value={newNoteFolder}
                  onChange={(e) => setNewNoteFolder(e.target.value)}
                  placeholder="Folder (e.g. SQL, React)"
                  aria-label="Folder name"
                  className="min-h-10 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
                />
                <textarea
                  rows={4}
                  required
                  value={newNoteContent}
                  onChange={(e) => setNewNoteContent(e.target.value)}
                  placeholder="Write your own-words explanation or key formula..."
                  aria-label="Note content"
                  className="w-full rounded-xl border border-border-subtle bg-surface p-3 text-sm"
                />
                <Button type="submit" size="sm">
                  Save to Library
                </Button>
              </form>
            </Card>

            <Card className="lg:col-span-7 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-base font-semibold text-dark">
                  <FolderOpen className="h-4 w-4 text-forest" aria-hidden="true" />
                  Personal Notes &amp; Spaced Repetition ({filteredNotes.length})
                </h2>
                <div className="relative">
                  <input
                    type="search"
                    value={librarySearch}
                    onChange={(e) => setLibrarySearch(e.target.value)}
                    placeholder="Search notes..."
                    aria-label="Search personal library"
                    className="min-h-9 rounded-lg border border-border-subtle bg-surface pl-8 pr-3 text-xs"
                  />
                  <Search
                    className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-grey"
                    aria-hidden="true"
                  />
                </div>
              </div>

              {filteredNotes.length === 0 ? (
                <p className="text-sm text-grey">No personal notes yet.</p>
              ) : (
                <ul className="space-y-2.5">
                  {filteredNotes.map((n) => (
                    <li
                      key={n.id}
                      className="rounded-xl border border-border-subtle bg-cream p-3.5 text-sm space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <Badge tone="neutral">{n.folder_name}</Badge>
                          <p className="mt-1 font-semibold text-dark">{n.title}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteLibraryItem('note', n.id)}
                          aria-label="Delete note"
                          className="text-grey hover:text-dark cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                      <p className="text-xs text-dark whitespace-pre-line">{n.content}</p>
                      <div className="flex items-center justify-between pt-1 text-xs text-grey">
                        <span>
                          Next review: <strong>{n.next_review_date || 'Today'}</strong> (every{' '}
                          {n.repetition_interval_days}d)
                        </span>
                        <button
                          type="button"
                          onClick={() => handleMarkReviewed(n)}
                          className="font-semibold text-forest hover:underline cursor-pointer"
                        >
                          Mark Revised
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>

          {/* Interactive Flashcards */}
          <Card padding="lg">
            <h2 className="text-base font-semibold text-dark">
              Revision Flashcards ({allFlashcards.length})
            </h2>
            {allFlashcards.length === 0 ? (
              <p className="mt-2 text-sm text-grey">
                Summarise notes in the Notes Summariser tab to generate interactive flashcards
                automatically.
              </p>
            ) : (
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {allFlashcards.map((fc) => {
                  const flipped = Boolean(flippedCards[fc.id]);
                  return (
                    <button
                      key={fc.id}
                      type="button"
                      onClick={() =>
                        setFlippedCards((prev) => ({ ...prev, [fc.id]: !prev[fc.id] }))
                      }
                      className="flex min-h-32 flex-col justify-between rounded-xl border border-border-subtle bg-cream p-4 text-left transition hover:border-olive cursor-pointer"
                    >
                      <span className="text-[11px] font-semibold uppercase text-grey">
                        {flipped ? 'Answer' : 'Prompt'} · {fc.source}
                      </span>
                      <p className="my-2 text-sm font-medium text-dark">
                        {flipped ? fc.back : fc.front}
                      </p>
                      <span className="inline-flex items-center gap-1 text-[11px] text-grey">
                        <RotateCw className="h-3 w-3" aria-hidden="true" /> Click to flip
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}
