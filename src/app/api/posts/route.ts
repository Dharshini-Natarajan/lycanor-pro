import { NextResponse } from 'next/server';
import { getCurrentUserContext } from '@/lib/auth/session';
import { createAdminSupabaseClient, createServerSupabaseClient } from '@/lib/supabase/server';
import {
  ALLOWED_IMAGE_MIMES,
  ALLOWED_VIDEO_MIMES,
  sanitizeFileName,
  sanitizePlainText,
  verifyFileMagicBytes,
} from '@/lib/security/validation';
import { checkRateLimit, getRequestClientKey } from '@/lib/security/rate-limit';
import { logAuditEvent } from '@/lib/security/audit';
import { evaluateAndAwardUserRecognition } from '@/lib/achievements/engine';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get('category');
  const tab = searchParams.get('tab') || 'for-you';
  const offset = Math.max(0, Number(searchParams.get('offset') || '0') || 0);
  const limit = Math.min(25, Math.max(5, Number(searchParams.get('limit') || '10') || 10));

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ posts: [], hasMore: false, configured: false });
  }

  const ctx = await getCurrentUserContext();
  const adminDb = createAdminSupabaseClient();
  const db = adminDb ?? supabase;

  let followingIds: string[] = [];
  if (ctx.authenticated && ctx.userId) {
    const { data: fRows } = await db
      .from('user_follows')
      .select('following_id')
      .eq('follower_id', ctx.userId);
    followingIds = (fRows ?? []).map((r) => r.following_id);
  }

  let query = db
    .from('posts')
    .select(
      `
      id,
      author_id,
      caption,
      hashtags,
      skills_tags,
      post_type,
      learning_category,
      visibility,
      is_official_announcement,
      created_at,
      post_media(id, media_type, storage_path, duration_seconds, order_index),
      likes(user_id),
      saved_posts(user_id),
      comments(id, author_id, parent_comment_id, content, created_at, is_removed)
    `
    )
    .eq('is_removed', false)
    .order('created_at', { ascending: false })
    .range(offset, offset + limit);

  if (category && category !== 'all') {
    query = query.eq('learning_category', category);
  }

  if (tab === 'projects') {
    query = query.eq('post_type', 'project');
  } else if (tab === 'achievements') {
    query = query.in('post_type', ['achievement', 'milestone']);
  } else if (tab === 'learning') {
    query = query.eq('post_type', 'learning');
  } else if (tab === 'following') {
    if (followingIds.length === 0) {
      return NextResponse.json({ posts: [], hasMore: false, configured: true });
    }
    query = query.in('author_id', followingIds);
  }

  if (!ctx.authenticated) {
    query = query.eq('visibility', 'public');
  } else if (ctx.role === 'company') {
    query = query.or('visibility.eq.public,is_official_announcement.eq.true');
  }

  const { data: rows, error } = await query;
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  const rawList = rows ?? [];
  const hasMore = rawList.length > limit;
  const pageRows = rawList.slice(0, limit);

  const authorIds = Array.from(
    new Set(
      pageRows.flatMap((r) => [
        r.author_id,
        ...(r.comments ?? []).map((c: { author_id: string }) => c.author_id),
      ])
    )
  );

  const authorMap = new Map<
    string,
    {
      full_name: string;
      username: string | null;
      headline: string | null;
      role: string;
      member_type: string;
    }
  >();

  if (authorIds.length > 0) {
    const { data: authors } = await db
      .from('profiles')
      .select('id, full_name, username, headline, role, member_type')
      .in('id', authorIds);
    for (const a of authors ?? []) {
      authorMap.set(a.id, {
        full_name: a.role === 'company' ? 'Organisation Partner' : a.full_name,
        username: a.role === 'company' ? null : a.username,
        headline: a.role === 'company' ? null : a.headline,
        role: a.role,
        member_type: a.member_type || 'student',
      });
    }
  }

  const storageClient = adminDb ?? supabase;
  const followingSet = new Set(followingIds);

  const posts = await Promise.all(
    pageRows.map(async (p) => {
      const sortedMedia = [...(p.post_media ?? [])].sort(
        (a: { order_index: number }, b: { order_index: number }) =>
          (a.order_index || 0) - (b.order_index || 0)
      );
      const media = await Promise.all(
        sortedMedia.map(
          async (m: {
            id: string;
            media_type: string;
            storage_path: string;
            duration_seconds: number | null;
          }) => {
            const { data: signed } = await storageClient.storage
              .from('lycanor-community')
              .createSignedUrl(m.storage_path, 3600);
            return {
              ...m,
              url: signed?.signedUrl || null,
            };
          }
        )
      );

      const author = authorMap.get(p.author_id) || {
        full_name: 'LYCANOR Member',
        username: null,
        headline: null,
        role: 'learner',
        member_type: 'student',
      };

      const visibleComments = (p.comments ?? [])
        .filter((c: { is_removed: boolean }) => !c.is_removed)
        .map(
          (c: {
            id: string;
            author_id: string;
            parent_comment_id: string | null;
            content: string;
            created_at: string;
          }) => ({
            id: c.id,
            parent_comment_id: c.parent_comment_id,
            content: c.content,
            created_at: c.created_at,
            author_name: authorMap.get(c.author_id)?.full_name || 'LYCANOR Member',
          })
        );

      return {
        id: p.id,
        author_id: p.author_id,
        author_name: p.is_official_announcement ? 'LYCANOR Official' : author.full_name,
        author_username: p.is_official_announcement ? 'lycanor' : author.username,
        author_headline: ctx.role === 'company' ? null : author.headline,
        author_member_type: p.is_official_announcement ? 'staff' : author.member_type,
        is_following_author: followingSet.has(p.author_id),
        caption: p.caption,
        hashtags: p.hashtags,
        skills_tags: p.skills_tags ?? [],
        post_type: p.post_type ?? 'learning',
        learning_category: p.learning_category,
        visibility: p.visibility,
        is_official_announcement: p.is_official_announcement,
        created_at: p.created_at,
        media,
        like_count: (p.likes ?? []).length,
        liked_by_me: ctx.userId
          ? (p.likes ?? []).some((l: { user_id: string }) => l.user_id === ctx.userId)
          : false,
        saved_by_me: ctx.userId
          ? (p.saved_posts ?? []).some((s: { user_id: string }) => s.user_id === ctx.userId)
          : false,
        comments: visibleComments,
      };
    })
  );

  return NextResponse.json({ posts, hasMore, configured: true });
}

export async function POST(req: Request) {
  const rl = checkRateLimit(getRequestClientKey(req, 'posts:create'), 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: 'Rate limit exceeded for posting.' }, { status: 429 });
  }

  const ctx = await getCurrentUserContext();
  if (!ctx.authenticated || !ctx.userId || !ctx.emailVerified) {
    return NextResponse.json({ error: 'Verified account required to publish posts.' }, { status: 401 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });
  }

  const formData = await req.formData().catch(() => null);
  if (!formData) {
    return NextResponse.json({ error: 'Multipart form data expected.' }, { status: 400 });
  }

  const caption = sanitizePlainText(String(formData.get('caption') || ''), 2500);
  if (!caption || caption.length < 3) {
    return NextResponse.json({ error: 'Please write a caption (at least 3 characters).' }, { status: 400 });
  }

  const hashtagsRaw = String(formData.get('hashtags') || '');
  const hashtags = hashtagsRaw
    .split(/[\s,]+/)
    .map((h) => h.replace(/^#/, '').trim())
    .filter(Boolean)
    .slice(0, 10);

  const skillsRaw = String(formData.get('skillsTags') || '');
  const skillsTags = skillsRaw
    .split(/[,]+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, 10);

  const postTypeRaw = String(formData.get('postType') || 'learning');
  const postType = ['text', 'image', 'project', 'achievement', 'learning', 'event', 'milestone'].includes(
    postTypeRaw
  )
    ? postTypeRaw
    : 'learning';

  const learningCategory =
    sanitizePlainText(String(formData.get('learningCategory') || ''), 80) || null;
  const visibilityVal = String(formData.get('visibility') || 'community');
  const visibility =
    visibilityVal === 'public' || visibilityVal === 'private' ? visibilityVal : 'community';
  const videoDuration = Number(formData.get('videoDuration') || '0');
  const files = formData
    .getAll('media')
    .filter((f): f is File => f instanceof File && f.size > 0);

  if (files.length > 6) {
    return NextResponse.json({ error: 'Maximum 6 media files per post.' }, { status: 400 });
  }

  let videoCount = 0;
  for (const file of files) {
    const isImage = ALLOWED_IMAGE_MIMES.has(file.type);
    const isVideo = ALLOWED_VIDEO_MIMES.has(file.type);
    if (!isImage && !isVideo) {
      return NextResponse.json(
        { error: `Unsupported media format: ${file.type || file.name}` },
        { status: 400 }
      );
    }
    if (isVideo) {
      videoCount += 1;
      if (videoCount > 1 || files.length > 1) {
        return NextResponse.json(
          { error: 'A post may include either 1 video (up to 30s) or multiple images.' },
          { status: 400 }
        );
      }
      if (videoDuration > 30) {
        return NextResponse.json(
          { error: 'Uploaded video must be 30 seconds or shorter.' },
          { status: 400 }
        );
      }
      if (file.size > 30 * 1024 * 1024) {
        return NextResponse.json({ error: 'Video exceeds 30 MB limit.' }, { status: 400 });
      }
    } else if (file.size > 8 * 1024 * 1024) {
      return NextResponse.json({ error: 'Each image must be 8 MB or smaller.' }, { status: 400 });
    }

    const bytes = new Uint8Array(await file.arrayBuffer());
    if (!verifyFileMagicBytes(bytes, file.type)) {
      return NextResponse.json(
        { error: `File "${file.name}" failed content verification.` },
        { status: 400 }
      );
    }
  }

  const { data: postRow, error: postError } = await supabase
    .from('posts')
    .insert({
      author_id: ctx.userId,
      caption,
      hashtags,
      skills_tags: skillsTags,
      post_type: postType,
      learning_category: learningCategory,
      visibility,
    })
    .select('id')
    .single();

  if (postError || !postRow) {
    return NextResponse.json(
      { error: postError?.message || 'Could not create post.' },
      { status: 400 }
    );
  }

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const safeName = sanitizeFileName(file.name);
    const path = `${ctx.userId}/${postRow.id}/${i}-${Date.now()}-${safeName}`;
    const bytes = new Uint8Array(await file.arrayBuffer());

    const { error: uploadErr } = await supabase.storage
      .from('lycanor-community')
      .upload(path, bytes, { contentType: file.type, upsert: false });

    if (!uploadErr) {
      await supabase.from('post_media').insert({
        post_id: postRow.id,
        media_type: ALLOWED_VIDEO_MIMES.has(file.type) ? 'video' : 'image',
        storage_path: path,
        duration_seconds: ALLOWED_VIDEO_MIMES.has(file.type)
          ? Math.min(30, Math.round(videoDuration || 30))
          : null,
        order_index: i,
      });
    }
  }

  await logAuditEvent({
    actorId: ctx.userId,
    actorRole: ctx.role,
    action: 'community.post_created',
    entityType: 'post',
    entityId: postRow.id,
  });

  await evaluateAndAwardUserRecognition(ctx.userId);

  return NextResponse.json({ ok: true, id: postRow.id });
}
