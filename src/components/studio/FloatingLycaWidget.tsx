'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Send, Sparkles, X } from 'lucide-react';
import { LycaMascot } from '@/components/brand/LycaMascot';
import { Button } from '@/components/ui/Button';

interface MiniMessage {
  role: 'user' | 'assistant';
  content: string;
}

const SUGGESTED_PROMPTS = [
  'What skills should I focus on for Full-Stack AI?',
  'Suggest a portfolio project to prove React + SQL skills.',
  'How can I tailor my resume without exaggerating?',
];

export function FloatingLycaWidget({ authenticated }: { authenticated: boolean }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<MiniMessage[]>([
    {
      role: 'assistant',
      content:
        'Hi! I am Lyca, your LYCANOR AI companion. Ask me for roadmap guidance, resume tips, project ideas, or technical explanations.',
    },
  ]);
  const [input, setInput] = useState('');
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [typing, setTyping] = useState(false);

  if (!authenticated) return null;

  const sendPrompt = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || typing) return;
    setMessages((prev) => [...prev, { role: 'user', content: trimmed }]);
    setInput('');
    setTyping(true);

    try {
      const res = await fetch('/api/studio/lyca', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conversationId,
          message: trimmed,
          language: 'English',
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        configured?: boolean;
        conversationId?: string;
        reply?: string;
        error?: string;
      };
      if (json.conversationId) setConversationId(json.conversationId);

      if (!res.ok || !json.ok || !json.reply) {
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            content:
              json.error ||
              'Lyca requires a valid AI_API_KEY in .env.local to reply live. You can also open Study Studio for tools.',
          },
        ]);
      } else {
        setMessages((prev) => [...prev, { role: 'assistant', content: json.reply! }]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'Network error contacting Lyca. Please try again.' },
      ]);
    } finally {
      setTyping(false);
    }
  };

  return (
    <div className="fixed bottom-20 right-4 z-40 lg:bottom-6 lg:right-6">
      {open && (
        <section
          aria-label="Lyca AI Assistant chat"
          className="mb-3 flex h-[460px] w-[min(360px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-border-subtle bg-surface shadow-2xl"
        >
          <div className="flex items-center justify-between ly-gradient-ai px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <div className="rounded-full bg-white/95 p-0.5">
                <LycaMascot size={30} />
              </div>
              <div>
                <p className="text-sm font-bold leading-tight">Lyca AI</p>
                <p className="text-[11px] text-white/85">Personal growth &amp; study coach</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <Link
                href="/study-studio"
                className="rounded-lg bg-white/20 px-2 py-1 text-[11px] font-medium hover:bg-white/30"
              >
                Full Studio
              </Link>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close Lyca chat"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg hover:bg-white/20 cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-cream p-3.5 text-xs">
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`rounded-2xl px-3.5 py-2.5 ${
                  m.role === 'user'
                    ? 'ml-8 bg-forest text-white'
                    : 'mr-8 border border-border-subtle bg-surface text-dark'
                }`}
              >
                <p className="whitespace-pre-line">{m.content}</p>
              </div>
            ))}
            {typing && (
              <div className="mr-12 inline-flex items-center gap-1.5 rounded-2xl border border-border-subtle bg-surface px-3.5 py-2 text-grey">
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-dark" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-grey [animation-delay:120ms]" />
                <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-dark [animation-delay:240ms]" />
                <span className="ml-1">Lyca is thinking...</span>
              </div>
            )}

            {messages.length === 1 && (
              <div className="space-y-1.5 pt-1">
                {SUGGESTED_PROMPTS.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => void sendPrompt(p)}
                    className="block w-full rounded-xl border border-border-subtle bg-surface px-3 py-2 text-left text-[11px] text-dark hover:bg-sage/60 cursor-pointer"
                  >
                    {p}
                  </button>
                ))}
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendPrompt(input);
            }}
            className="flex gap-2 border-t border-border-subtle bg-surface p-2.5"
          >
            <label htmlFor="floating-lyca-input" className="visually-hidden">
              Message Lyca
            </label>
            <input
              id="floating-lyca-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask Lyca anything..."
              className="min-h-10 flex-1 rounded-xl border border-border-subtle bg-surface px-3 text-xs text-dark"
            />
            <Button type="submit" size="sm" variant="gradient" disabled={typing}>
              <Send className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? 'Minimise Lyca AI Assistant' : 'Open Lyca AI Assistant'}
        aria-expanded={open}
        className="group relative flex h-14 items-center gap-2 rounded-full ly-gradient-ai px-3.5 text-white shadow-lg transition-transform hover:scale-105 cursor-pointer"
      >
        <span className="rounded-full bg-white p-0.5">
          <LycaMascot size={34} />
        </span>
        <span className="hidden sm:inline pr-1 text-xs font-bold tracking-wide">
          Ask Lyca
        </span>
        <Sparkles className="h-3.5 w-3.5 text-white sm:hidden" aria-hidden="true" />
      </button>
    </div>
  );
}
