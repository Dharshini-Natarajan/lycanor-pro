'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Flag,
  Heart,
  ImagePlus,
  MessageCircle,
  Pencil,
  Reply,
  Share2,
  Trash2,
  UserCheck,
  UserPlus,
  Video,
} from 'lucide-react';
import { LEARNING_CATEGORIES } from '@/data/learning-catalog';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { Modal } from '@/components/ui/Modal';
import { StoriesStrip } from '@/components/posts/StoriesStrip';
import type { UserRole } from '@/lib/auth/session';

interface FeedMedia {
  id: string;
  media_type: 'image' | 'video';
  url: string | null;
  duration_seconds: number | null;
}

interface FeedComment {
  id: string;
  parent_comment_id: string | null;
  content: string;
  created_at: string;
  author_name: string;
}

interface FeedPost {
  id: string;
  author_id: string;
  author_name: string;
  author_username: string | null;
  author_headline: string | null;
  author_member_type: string;
  is_following_author: boolean;
  caption: string;
  hashtags: string[];
  skills_tags: string[];
  post_type: string;
  learning_category: string | null;
  visibility: 'public' | 'community' | 'private';
  is_official_announcement: boolean;
  created_at: string;
  media: FeedMedia[];
  like_count: number;
  liked_by_me: boolean;
  saved_by_me: boolean;
  comments: FeedComment[];
}

const FEED_TABS = [
  { id: 'for-you', label: 'For You' },
  { id: 'following', label: 'Following' },
  { id: 'latest', label: 'Latest' },
  { id: 'projects', label: 'Projects' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'learning', label: 'Learning' },
] as const;

function MediaCarousel({ media }: { media: FeedMedia[] }) {
  const [idx, setIdx] = useState(0);
  if (media.length === 0) return null;

  const current = media[Math.min(idx, media.length - 1)];
  if (!current?.url) return null;

  return (
    <div className="relative overflow-hidden rounded-2xl border border-border-subtle bg-black/5">
      {current.media_type === 'video' ? (
        <video
          src={current.url}
          controls
          preload="metadata"
          className="aspect-video max-h-[460px] w-full bg-black object-contain"
        />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={current.url}
          alt="Post showcase media"
          loading="lazy"
          className="aspect-[16/10] max-h-[460px] w-full object-cover transition-transform duration-300"
        />
      )}

      {media.length > 1 && (
        <>
          <button
            type="button"
            onClick={() => setIdx((i) => (i > 0 ? i - 1 : media.length - 1))}
            aria-label="Previous image"
            className="absolute left-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-black/55 text-white hover:bg-black/75 cursor-pointer"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setIdx((i) => (i + 1) % media.length)}
            aria-label="Next image"
            className="absolute right-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-black/55 text-white hover:bg-black/75 cursor-pointer"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
          <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5 rounded-full bg-black/45 px-2.5 py-1">
            {media.map((m, dotIdx) => (
              <button
                key={m.id}
                type="button"
                aria-label={`Slide ${dotIdx + 1}`}
                onClick={() => setIdx(dotIdx)}
                className={`h-2 w-2 rounded-full cursor-pointer ${
                  dotIdx === idx ? 'bg-white' : 'bg-white/45'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export function PostsFeedClient({
  authenticated,
  currentUserId,
  role,
  showStories = true,
}: {
  authenticated: boolean;
  currentUserId: string | null;
  role: UserRole | null;
  showStories?: boolean;
}) {
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [activeTab, setActiveTab] = useState<string>('for-you');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusMessage, setStatusMessage] = useState<{
    tone: 'success' | 'error' | 'info';
    text: string;
  } | null>(null);

  // Composer state
  const [postType, setPostType] = useState('learning');
  const [caption, setCaption] = useState('');
  const [hashtags, setHashtags] = useState('');
  const [skillsTags, setSkillsTags] = useState('');
  const [learningCategory, setLearningCategory] = useState('');
  const [visibility, setVisibility] = useState<'public' | 'community' | 'private'>('community');
  const [mediaFiles, setMediaFiles] = useState<File[]>([]);
  const [videoDuration, setVideoDuration] = useState<number>(0);
  const [publishing, setPublishing] = useState(false);

  // Interactions
  const [expandedCaptions, setExpandedCaptions] = useState<Record<string, boolean>>({});
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});
  const [replyingTo, setReplyingTo] = useState<Record<string, string | null>>({});
  const [reportingPostId, setReportingPostId] = useState<string | null>(null);
  const [reportReason, setReportReason] = useState('Spam or misleading content');
  const [reportDetails, setReportDetails] = useState('');
  const [editingPost, setEditingPost] = useState<FeedPost | null>(null);
  const [editCaption, setEditCaption] = useState('');

  const sentinelRef = useRef<HTMLDivElement>(null);

  const fetchPosts = useCallback(
    async (offsetVal: number, append: boolean) => {
      const params = new URLSearchParams();
      params.set('tab', activeTab);
      params.set('offset', String(offsetVal));
      params.set('limit', '8');
      if (categoryFilter !== 'all') params.set('category', categoryFilter);

      const res = await fetch(`/api/posts?${params.toString()}`);
      const json = (await res.json()) as { posts?: FeedPost[]; hasMore?: boolean };
      const incoming = json.posts || [];
      setHasMore(Boolean(json.hasMore));
      setPosts((prev) => (append ? [...prev, ...incoming] : incoming));
    },
    [activeTab, categoryFilter]
  );

  useEffect(() => {
    let active = true;
    Promise.resolve().then(async () => {
      if (!active) return;
      setLoading(true);
      await fetchPosts(0, false);
      if (active) setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [fetchPosts]);

  // Smooth infinite scrolling via IntersectionObserver
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !hasMore || loadingMore) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !loadingMore) {
          setLoadingMore(true);
          fetchPosts(posts.length, true).finally(() => setLoadingMore(false));
        }
      },
      { rootMargin: '200px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [fetchPosts, hasMore, loadingMore, posts.length]);

  const handleMediaSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || []);
    setStatusMessage(null);
    if (selected.length === 0) {
      setMediaFiles([]);
      setVideoDuration(0);
      return;
    }

    const firstVideo = selected.find((f) => f.type.startsWith('video/'));
    if (firstVideo) {
      const url = URL.createObjectURL(firstVideo);
      const vid = document.createElement('video');
      vid.preload = 'metadata';
      vid.onloadedmetadata = () => {
        URL.revokeObjectURL(url);
        if (vid.duration > 30) {
          setStatusMessage({
            tone: 'error',
            text: `Video is ${Math.round(vid.duration)}s. Maximum length is 30 seconds.`,
          });
          setMediaFiles([]);
          setVideoDuration(0);
        } else {
          setMediaFiles([firstVideo]);
          setVideoDuration(Math.round(vid.duration));
        }
      };
      vid.src = url;
    } else {
      setMediaFiles(selected.slice(0, 6));
      setVideoDuration(0);
    }
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage(null);
    setPublishing(true);

    try {
      const fd = new FormData();
      fd.append('postType', postType);
      fd.append('caption', caption);
      fd.append('hashtags', hashtags);
      fd.append('skillsTags', skillsTags);
      fd.append('learningCategory', learningCategory);
      fd.append('visibility', visibility);
      fd.append('videoDuration', String(videoDuration));
      for (const file of mediaFiles) fd.append('media', file);

      const res = await fetch('/api/posts', { method: 'POST', body: fd });
      const json = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !json.ok) {
        setStatusMessage({ tone: 'error', text: json.error || 'Could not publish post.' });
        return;
      }

      setCaption('');
      setHashtags('');
      setSkillsTags('');
      setMediaFiles([]);
      setVideoDuration(0);
      setStatusMessage({ tone: 'success', text: 'Your update is live in the community feed!' });
      await fetchPosts(0, false);
    } catch {
      setStatusMessage({ tone: 'error', text: 'Network error while publishing post.' });
    } finally {
      setPublishing(false);
    }
  };

  const handleToggle = async (postId: string, action: 'toggle_like' | 'toggle_save') => {
    const res = await fetch(`/api/posts/${postId}/interact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action }),
    });
    if (res.ok) await fetchPosts(0, false);
  };

  const handleFollowToggle = async (targetUserId: string) => {
    const res = await fetch('/api/community/follow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetUserId }),
    });
    if (res.ok) await fetchPosts(0, false);
  };

  const handleComment = async (postId: string) => {
    const content = (commentInputs[postId] || '').trim();
    if (!content) return;
    const res = await fetch(`/api/posts/${postId}/interact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'comment',
        content,
        parentCommentId: replyingTo[postId] || null,
      }),
    });
    if (res.ok) {
      setCommentInputs((prev) => ({ ...prev, [postId]: '' }));
      setReplyingTo((prev) => ({ ...prev, [postId]: null }));
      await fetchPosts(0, false);
    }
  };

  const handleShare = async (postId: string) => {
    const url = `${window.location.origin}/posts#${postId}`;
    await navigator.clipboard?.writeText(url);
    setStatusMessage({ tone: 'info', text: 'Post link copied to clipboard.' });
  };

  const handleDelete = async (postId: string) => {
    const res = await fetch(`/api/posts/${postId}`, { method: 'DELETE' });
    if (res.ok) await fetchPosts(0, false);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPost) return;
    const res = await fetch(`/api/posts/${editingPost.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ caption: editCaption }),
    });
    if (res.ok) {
      setEditingPost(null);
      await fetchPosts(0, false);
    }
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportingPostId) return;
    const res = await fetch(`/api/posts/${reportingPostId}/interact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'report',
        reason: reportReason,
        details: reportDetails,
      }),
    });
    if (res.ok) {
      setReportingPostId(null);
      setReportDetails('');
      setStatusMessage({ tone: 'success', text: 'Report submitted to LYCANOR moderation.' });
    }
  };

  return (
    <div className="space-y-5">
      {showStories && (
        <StoriesStrip
          authenticated={authenticated}
          currentUserId={currentUserId}
          canCreate={role !== 'company'}
        />
      )}

      {/* Feed Navigation Tabs & Category Filter */}
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-border-subtle bg-surface p-3 sm:flex-row sm:items-center">
        <div role="tablist" aria-label="Feed tabs" className="flex flex-wrap gap-1">
          {FEED_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={activeTab === t.id}
              onClick={() => setActiveTab(t.id)}
              className={`min-h-9 rounded-xl px-3 text-xs font-semibold transition cursor-pointer ${
                activeTab === t.id
                  ? 'bg-forest text-white shadow-xs'
                  : 'text-grey hover:bg-sage/70 hover:text-dark'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <select
          aria-label="Filter by learning category"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="min-h-9 rounded-xl border border-border-subtle bg-surface px-3 text-xs text-dark"
        >
          <option value="all">All Skills &amp; Topics</option>
          {LEARNING_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {statusMessage && <Alert tone={statusMessage.tone}>{statusMessage.text}</Alert>}

      {/* Composer */}
      {authenticated && role !== 'company' && (
        <Card padding="md" className="space-y-3">
          <form onSubmit={handlePublish} className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-forest">
                Share an update with LYCANOR
              </span>
              <select
                aria-label="Post type"
                value={postType}
                onChange={(e) => setPostType(e.target.value)}
                className="min-h-8 rounded-lg border border-border-subtle bg-surface px-2.5 text-xs font-medium text-dark"
              >
                <option value="learning">Learning Update</option>
                <option value="project">Project Showcase</option>
                <option value="achievement">Achievement</option>
                <option value="milestone">Professional Milestone</option>
                <option value="event">Event Announcement</option>
                <option value="image">Visual / Carousel</option>
                <option value="text">Discussion / Note</option>
              </select>
            </div>

            <textarea
              rows={2}
              required
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="What did you build, learn, or achieve today?"
              aria-label="Post caption"
              className="w-full rounded-xl border border-border-subtle bg-surface p-3 text-sm text-dark"
            />

            <div className="grid gap-2 sm:grid-cols-3">
              <input
                type="text"
                value={hashtags}
                onChange={(e) => setHashtags(e.target.value)}
                placeholder="#nextjs #ai #design"
                aria-label="Hashtags"
                className="min-h-9 rounded-xl border border-border-subtle bg-surface px-3 text-xs"
              />
              <input
                type="text"
                value={skillsTags}
                onChange={(e) => setSkillsTags(e.target.value)}
                placeholder="Skills: React, Python, SQL"
                aria-label="Skills tags"
                className="min-h-9 rounded-xl border border-border-subtle bg-surface px-3 text-xs"
              />
              <select
                value={visibility}
                onChange={(e) =>
                  setVisibility(e.target.value as 'public' | 'community' | 'private')
                }
                aria-label="Post visibility"
                className="min-h-9 rounded-xl border border-border-subtle bg-surface px-3 text-xs"
              >
                <option value="community">Community</option>
                <option value="public">Public</option>
                <option value="private">Private</option>
              </select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-xl border border-border-subtle bg-cream px-3 text-xs font-medium text-dark hover:bg-sage">
                  <ImagePlus className="h-4 w-4 text-forest" aria-hidden="true" />
                  <Video className="h-4 w-4 text-dark" aria-hidden="true" />
                  <span>
                    {mediaFiles.length > 0
                      ? `${mediaFiles.length} selected`
                      : 'Images (up to 6) or 30s Video'}
                  </span>
                  <input
                    type="file"
                    multiple
                    accept="image/png,image/jpeg,image/webp,image/gif,video/mp4,video/webm,video/quicktime"
                    onChange={handleMediaSelect}
                    className="visually-hidden"
                  />
                </label>

                <select
                  aria-label="Learning category"
                  value={learningCategory}
                  onChange={(e) => setLearningCategory(e.target.value)}
                  className="min-h-9 rounded-xl border border-border-subtle bg-surface px-2.5 text-xs"
                >
                  <option value="">Topic (optional)</option>
                  {LEARNING_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <Button type="submit" size="sm" loading={publishing}>
                Publish
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Feed Stream with Skeletons */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2].map((sk) => (
            <Card key={sk} className="animate-pulse space-y-3">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-sage" />
                <div className="space-y-1.5">
                  <div className="h-3 w-36 rounded bg-sage" />
                  <div className="h-2.5 w-24 rounded bg-sage/70" />
                </div>
              </div>
              <div className="h-44 w-full rounded-xl bg-sage/60" />
            </Card>
          ))}
        </div>
      ) : posts.length === 0 ? (
        <Card className="text-center py-10">
          <p className="text-sm font-semibold text-dark">No posts in this feed view yet</p>
          <p className="mt-1 text-xs text-grey">
            Switch tabs, explore members, or publish the first showcase update.
          </p>
        </Card>
      ) : (
        <div className="space-y-5">
          {posts.map((post) => {
            const isOwner = currentUserId === post.author_id;
            const isLong = post.caption.length > 260;
            const isExpanded = Boolean(expandedCaptions[post.id]);
            const topComments = post.comments.filter((c) => !c.parent_comment_id);
            const repliesByParent = post.comments.reduce<Record<string, FeedComment[]>>(
              (acc, c) => {
                if (c.parent_comment_id) {
                  acc[c.parent_comment_id] = acc[c.parent_comment_id] || [];
                  acc[c.parent_comment_id].push(c);
                }
                return acc;
              },
              {}
            );

            return (
              <Card key={post.id} id={post.id} hoverable padding="md" className="space-y-3.5">
                {/* Post Header */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full ly-gradient-ai text-xs font-bold text-white">
                      {post.author_name.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {post.author_username ? (
                          <Link
                            href={`/profile/${post.author_username}`}
                            className="text-sm font-bold text-dark hover:text-forest truncate"
                          >
                            {post.author_name}
                          </Link>
                        ) : (
                          <span className="text-sm font-bold text-dark truncate">
                            {post.author_name}
                          </span>
                        )}
                        <Badge
                          tone={
                            post.is_official_announcement
                              ? 'terracotta'
                              : post.post_type === 'achievement'
                              ? 'yellow'
                              : post.post_type === 'project'
                              ? 'aqua'
                              : 'forest'
                          }
                        >
                          {post.is_official_announcement ? 'Official' : post.post_type}
                        </Badge>
                      </div>
                      <p className="text-[11px] text-grey truncate">
                        {post.author_headline || post.author_member_type} ·{' '}
                        {new Date(post.created_at).toLocaleDateString('en-IN')}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {authenticated && !isOwner && role !== 'company' && (
                      <button
                        type="button"
                        onClick={() => handleFollowToggle(post.author_id)}
                        className={`inline-flex h-8 items-center gap-1 rounded-xl border px-2.5 text-[11px] font-semibold cursor-pointer ${
                          post.is_following_author
                            ? 'border-border-subtle bg-sage text-dark'
                            : 'border-forest bg-forest text-white'
                        }`}
                      >
                        {post.is_following_author ? (
                          <>
                            <UserCheck className="h-3.5 w-3.5" aria-hidden="true" /> Connected
                          </>
                        ) : (
                          <>
                            <UserPlus className="h-3.5 w-3.5" aria-hidden="true" /> Connect
                          </>
                        )}
                      </button>
                    )}
                    {isOwner && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingPost(post);
                            setEditCaption(post.caption);
                          }}
                          aria-label="Edit post"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-grey hover:bg-sage cursor-pointer"
                        >
                          <Pencil className="h-4 w-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(post.id)}
                          aria-label="Delete post"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-grey hover:bg-sage hover:text-dark cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </>
                    )}
                    {authenticated && (
                      <button
                        type="button"
                        onClick={() => setReportingPostId(post.id)}
                        aria-label="Report post"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-grey hover:bg-sage cursor-pointer"
                      >
                        <Flag className="h-4 w-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Caption with clean Read more */}
                <div className="text-sm text-dark">
                  <p className="whitespace-pre-line">
                    {isLong && !isExpanded ? `${post.caption.slice(0, 260)}...` : post.caption}
                  </p>
                  {isLong && (
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedCaptions((p) => ({ ...p, [post.id]: !p[post.id] }))
                      }
                      className="mt-1 text-xs font-semibold text-forest hover:underline cursor-pointer"
                    >
                      {isExpanded ? 'Show less' : 'Read more'}
                    </button>
                  )}
                </div>

                {/* Tags */}
                {(post.hashtags.length > 0 || post.skills_tags.length > 0) && (
                  <div className="flex flex-wrap gap-1.5">
                    {post.skills_tags.map((sk) => (
                      <Badge key={sk} tone="neutral">
                        {sk}
                      </Badge>
                    ))}
                    {post.hashtags.map((tag) => (
                      <Link
                        key={tag}
                        href={`/search?q=${encodeURIComponent(tag)}`}
                        className="text-xs font-medium text-forest hover:underline"
                      >
                        #{tag}
                      </Link>
                    ))}
                  </div>
                )}

                {/* Media Carousel */}
                <MediaCarousel media={post.media} />

                {/* Interaction Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-3 text-xs">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={!authenticated}
                      onClick={() => handleToggle(post.id, 'toggle_like')}
                      className={`inline-flex min-h-9 items-center gap-1.5 rounded-xl px-3 font-semibold transition cursor-pointer ${
                        post.liked_by_me
                          ? 'bg-[#09090B] text-white dark:bg-white dark:text-[#09090B]'
                          : 'text-grey hover:bg-sage/70 hover:text-dark'
                      }`}
                    >
                      <Heart className="h-4 w-4" aria-hidden="true" />
                      {post.like_count}
                    </button>
                    <span className="inline-flex min-h-9 items-center gap-1.5 px-2 text-grey">
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      {post.comments.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleShare(post.id)}
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-xl px-2.5 font-medium text-grey hover:bg-sage/70 hover:text-dark cursor-pointer"
                    >
                      <Share2 className="h-4 w-4" aria-hidden="true" />
                      Share
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={!authenticated}
                    onClick={() => handleToggle(post.id, 'toggle_save')}
                    className={`inline-flex min-h-9 items-center gap-1.5 rounded-xl px-3 font-medium cursor-pointer ${
                      post.saved_by_me
                        ? 'bg-forest/15 text-forest'
                        : 'text-grey hover:bg-sage/70 hover:text-dark'
                    }`}
                  >
                    <Bookmark className="h-4 w-4" aria-hidden="true" />
                    {post.saved_by_me ? 'Saved' : 'Save'}
                  </button>
                </div>

                {/* Threaded Comments */}
                {topComments.length > 0 && (
                  <ul className="space-y-2 rounded-xl bg-cream p-3 text-xs">
                    {topComments.map((c) => (
                      <li key={c.id} className="space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-dark">
                            <strong>{c.author_name}: </strong>
                            {c.content}
                          </p>
                          {authenticated && (
                            <button
                              type="button"
                              onClick={() =>
                                setReplyingTo((prev) => ({ ...prev, [post.id]: c.id }))
                              }
                              className="inline-flex items-center gap-1 text-[11px] font-medium text-forest hover:underline shrink-0 cursor-pointer"
                            >
                              <Reply className="h-3 w-3" aria-hidden="true" /> Reply
                            </button>
                          )}
                        </div>
                        {(repliesByParent[c.id] || []).map((rep) => (
                          <p
                            key={rep.id}
                            className="ml-4 border-l-2 border-border-subtle pl-2.5 text-[11px] text-dark"
                          >
                            <strong>{rep.author_name}: </strong>
                            {rep.content}
                          </p>
                        ))}
                      </li>
                    ))}
                  </ul>
                )}

                {authenticated && (
                  <div className="space-y-1">
                    {replyingTo[post.id] && (
                      <div className="flex items-center justify-between text-[11px] text-forest">
                        <span>Replying to comment</span>
                        <button
                          type="button"
                          onClick={() =>
                            setReplyingTo((prev) => ({ ...prev, [post.id]: null }))
                          }
                          className="underline cursor-pointer"
                        >
                          Cancel reply
                        </button>
                      </div>
                    )}
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={commentInputs[post.id] || ''}
                        onChange={(e) =>
                          setCommentInputs((prev) => ({ ...prev, [post.id]: e.target.value }))
                        }
                        placeholder="Add a constructive comment..."
                        aria-label="Add comment"
                        className="min-h-10 flex-1 rounded-xl border border-border-subtle bg-surface px-3 text-xs text-dark"
                      />
                      <Button size="sm" onClick={() => handleComment(post.id)}>
                        Post
                      </Button>
                    </div>
                  </div>
                )}
              </Card>
            );
          })}

          {hasMore && (
            <div ref={sentinelRef} className="flex justify-center py-4">
              <Button
                variant="outline"
                loading={loadingMore}
                onClick={() => {
                  setLoadingMore(true);
                  fetchPosts(posts.length, true).finally(() => setLoadingMore(false));
                }}
              >
                Load more posts
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Report Modal */}
      <Modal
        open={Boolean(reportingPostId)}
        onClose={() => setReportingPostId(null)}
        title="Report Community Post"
      >
        <form onSubmit={handleReportSubmit} className="space-y-4">
          <select
            value={reportReason}
            onChange={(e) => setReportReason(e.target.value)}
            aria-label="Report reason"
            className="min-h-11 w-full rounded-xl border border-border-subtle bg-surface px-3 text-sm"
          >
            <option value="Spam or misleading content">Spam or misleading content</option>
            <option value="Harassment or abusive language">Harassment or abusive language</option>
            <option value="Plagiarism or copyright infringement">
              Plagiarism or copyright infringement
            </option>
            <option value="Personal information exposure">Personal information exposure</option>
          </select>
          <textarea
            rows={3}
            value={reportDetails}
            onChange={(e) => setReportDetails(e.target.value)}
            placeholder="Additional details..."
            className="w-full rounded-xl border border-border-subtle bg-surface p-3 text-sm"
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setReportingPostId(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="danger">
              Submit Report
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Modal */}
      <Modal open={Boolean(editingPost)} onClose={() => setEditingPost(null)} title="Edit Post">
        <form onSubmit={handleSaveEdit} className="space-y-4">
          <textarea
            rows={4}
            required
            value={editCaption}
            onChange={(e) => setEditCaption(e.target.value)}
            className="w-full rounded-xl border border-border-subtle bg-surface p-3 text-sm"
          />
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setEditingPost(null)}>
              Cancel
            </Button>
            <Button type="submit">Save Changes</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
