'use client';

import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Sparkles, Trash2 } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';

export interface StoryItem {
  id: string;
  author_id: string;
  title: string;
  category: string;
  accent_color: string;
  caption: string;
  media_url: string | null;
  author_name: string;
  author_username: string | null;
  author_member_type: string;
  created_at: string;
}

export function StoriesStrip({
  authenticated,
  currentUserId,
  canCreate,
}: {
  authenticated: boolean;
  currentUserId: string | null;
  canCreate: boolean;
}) {
  const [stories, setStories] = useState<StoryItem[]>([]);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('milestone');
  const [caption, setCaption] = useState('');
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/stories')
      .then((r) => (r.ok ? r.json() : { stories: [] }))
      .then((json: { stories?: StoryItem[] }) => {
        if (active) setStories(json.stories || []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const refreshStories = async () => {
    const res = await fetch('/api/stories');
    if (res.ok) {
      const json = (await res.json()) as { stories?: StoryItem[] };
      setStories(json.stories || []);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('title', title);
      fd.append('category', category);
      fd.append('caption', caption);
      if (mediaFile) fd.append('media', mediaFile);

      const res = await fetch('/api/stories', { method: 'POST', body: fd });
      if (res.ok) {
        setTitle('');
        setCaption('');
        setMediaFile(null);
        setCreateOpen(false);
        await refreshStories();
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    const res = await fetch(`/api/stories?id=${id}`, { method: 'DELETE' });
    if (res.ok) {
      setActiveIndex(null);
      await refreshStories();
    }
  };

  const activeStory = activeIndex !== null ? stories[activeIndex] ?? null : null;

  return (
    <div className="rounded-2xl border border-border-subtle bg-surface p-4 shadow-[0_2px_10px_rgba(9,9,11,0.04)]">
      <div className="flex items-center justify-between mb-3">
        <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-grey">
          <Sparkles className="h-3.5 w-3.5 text-forest" aria-hidden="true" />
          Stories &amp; Highlights
        </p>
        {stories.length > 0 && (
          <span className="text-[11px] text-grey">{stories.length} active</span>
        )}
      </div>

      <div className="flex gap-4 overflow-x-auto no-scrollbar pb-1">
        {authenticated && canCreate && (
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="flex w-18 shrink-0 flex-col items-center gap-1.5 cursor-pointer group"
          >
            <span className="flex h-15 w-15 items-center justify-center rounded-full border-2 border-dashed border-forest bg-sage/60 text-forest transition-transform group-hover:scale-105">
              <Plus className="h-6 w-6" aria-hidden="true" />
            </span>
            <span className="w-full truncate text-center text-[11px] font-medium text-dark">
              Add Highlight
            </span>
          </button>
        )}

        {stories.length === 0 ? (
          <div className="flex items-center py-2 text-xs text-grey">
            No highlights posted yet. Share a project launch, milestone, or achievement highlight.
          </div>
        ) : (
          stories.map((story, idx) => (
            <button
              key={story.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className="flex w-18 shrink-0 flex-col items-center gap-1.5 cursor-pointer group"
            >
              <span className="rounded-full p-[2.5px] ly-gradient-story-ring transition-transform group-hover:scale-105">
                <span className="flex h-14 w-14 items-center justify-center overflow-hidden rounded-full border-2 border-surface bg-cream text-sm font-bold text-forest">
                  {story.media_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={story.media_url}
                      alt={story.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    story.author_name.slice(0, 2).toUpperCase()
                  )}
                </span>
              </span>
              <span className="w-full truncate text-center text-[11px] font-medium text-dark">
                {story.title}
              </span>
            </button>
          ))
        )}
      </div>

      {/* Story Viewer Modal */}
      <Modal
        open={Boolean(activeStory)}
        onClose={() => setActiveIndex(null)}
        title={activeStory?.title || 'Highlight'}
        description={
          activeStory
            ? `${activeStory.author_name} · ${activeStory.category}`
            : undefined
        }
        maxWidthClass="max-w-md"
      >
        {activeStory && (
          <div className="space-y-4">
            {/* Progress indicator bars */}
            <div className="flex gap-1">
              {stories.map((s, i) => (
                <div
                  key={s.id}
                  className={`h-1 flex-1 rounded-full ${
                    i <= (activeIndex ?? 0) ? 'bg-forest' : 'bg-sage'
                  }`}
                />
              ))}
            </div>

            {activeStory.media_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={activeStory.media_url}
                alt={activeStory.title}
                className="max-h-80 w-full rounded-2xl object-cover"
              />
            ) : (
              <div className="rounded-2xl ly-gradient-hero p-6 text-white">
                <Badge tone="yellow">{activeStory.category}</Badge>
                <p className="mt-3 text-lg font-bold">{activeStory.title}</p>
              </div>
            )}

            <p className="text-sm text-dark">{activeStory.caption}</p>

            <div className="flex items-center justify-between pt-2">
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={activeIndex === 0}
                  onClick={() =>
                    setActiveIndex((i) => (i !== null && i > 0 ? i - 1 : i))
                  }
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  Prev
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={activeIndex === stories.length - 1}
                  onClick={() =>
                    setActiveIndex((i) =>
                      i !== null && i < stories.length - 1 ? i + 1 : i
                    )
                  }
                >
                  Next
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>

              {currentUserId === activeStory.author_id && (
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => handleDelete(activeStory.id)}
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Remove
                </Button>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Create Highlight Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Add Community Highlight"
        description="Share a quick milestone, project launch, or event update."
      >
        <form onSubmit={handleCreate} className="space-y-3">
          <div>
            <label htmlFor="st-title" className="block text-xs font-medium text-grey">
              Short highlight title
            </label>
            <input
              id="st-title"
              type="text"
              required
              maxLength={40}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Shipped API v2!"
              className="mt-1 min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
            />
          </div>
          <div>
            <label htmlFor="st-cat" className="block text-xs font-medium text-grey">
              Category
            </label>
            <select
              id="st-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1 min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
            >
              <option value="milestone">Learning Milestone</option>
              <option value="project">Project Launch</option>
              <option value="achievement">Achievement</option>
              <option value="event">Event</option>
              <option value="activity">Community Activity</option>
            </select>
          </div>
          <div>
            <label htmlFor="st-cap" className="block text-xs font-medium text-grey">
              Caption
            </label>
            <textarea
              id="st-cap"
              rows={3}
              required
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Tell the community what happened..."
              className="mt-1 w-full rounded-xl border border-border-subtle bg-surface p-3 text-sm"
            />
          </div>
          <div>
            <label htmlFor="st-img" className="block text-xs font-medium text-grey">
              Cover image (optional)
            </label>
            <input
              id="st-img"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(e) => setMediaFile(e.target.files?.[0] || null)}
              className="mt-1 block w-full text-xs"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              Publish Highlight
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
