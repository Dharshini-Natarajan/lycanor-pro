import { NextResponse } from 'next/server';
import { getCurrentUserContext } from '@/lib/auth/session';
import { createAdminSupabaseClient, createServerSupabaseClient } from '@/lib/supabase/server';
import {
  ALLOWED_IMAGE_MIMES,
  sanitizeFileName,
  sanitizePlainText,
  verifyFileMagicBytes,
} from '@/lib/security/validation';

export async function GET() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ stories: [] });

  const adminDb = createAdminSupabaseClient();
  const db = adminDb ?? supabase;

  const { data: rows } = await db
    .from('stories')
    .select('id, author_id, title, category, media_path, accent_color, caption, is_featured, expires_at, created_at')
    .gt('expires_at', new Date().toISOString())
    .order('is_featured', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(24);

  const authorIds = Array.from(new Set((rows ?? []).map((r) => r.author_id)));
  const authorMap = new Map<string, { full_name: string; username: string | null; member_type: string }>();
  if (authorIds.length > 0) {
    const { data: authors } = await db
      .from('profiles')
      .select('id, full_name, username, member_type, role')
      .in('id', authorIds);
    for (const a of authors ?? []) {
      authorMap.set(a.id, {
        full_name: a.role === 'company' ? 'LYCANOR Partner' : a.full_name,
        username: a.username,
        member_type: a.member_type || 'student',
      });
    }
  }

  const stories = await Promise.all(
    (rows ?? []).map(async (s) => {
      let mediaUrl: string | null = null;
      if (s.media_path) {
        const { data: signed } = await db.storage
          .from('lycanor-community')
          .createSignedUrl(s.media_path, 3600);
        mediaUrl = signed?.signedUrl || null;
      }
      const author = authorMap.get(s.author_id);
      return {
        ...s,
        media_url: mediaUrl,
        author_name: author?.full_name || 'LYCANOR Member',
        author_username: author?.username || null,
        author_member_type: author?.member_type || 'student',
      };
    })
  );

  return NextResponse.json({ stories });
}

export async function POST(req: Request) {
  const ctx = await getCurrentUserContext();
  if (!ctx.authenticated || !ctx.userId || !ctx.emailVerified) {
    return NextResponse.json({ error: 'Verified account required.' }, { status: 401 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });

  const formData = await req.formData().catch(() => null);
  if (!formData) return NextResponse.json({ error: 'Multipart form expected.' }, { status: 400 });

  const title = sanitizePlainText(String(formData.get('title') || ''), 80);
  const caption = sanitizePlainText(String(formData.get('caption') || ''), 500);
  const categoryRaw = String(formData.get('category') || 'milestone');
  const category = ['achievement', 'project', 'milestone', 'event', 'activity'].includes(categoryRaw)
    ? categoryRaw
    : 'milestone';
  const accentColor = String(formData.get('accentColor') || '#09090B').slice(0, 20);

  if (title.length < 2 || caption.length < 3) {
    return NextResponse.json({ error: 'Provide a highlight title and short caption.' }, { status: 400 });
  }

  let mediaPath: string | null = null;
  const file = formData.get('media');
  if (file instanceof File && file.size > 0) {
    if (!ALLOWED_IMAGE_MIMES.has(file.type) || file.size > 6 * 1024 * 1024) {
      return NextResponse.json({ error: 'Story image must be PNG/JPEG/WEBP under 6 MB.' }, { status: 400 });
    }
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (!verifyFileMagicBytes(bytes, file.type)) {
      return NextResponse.json({ error: 'Image failed verification.' }, { status: 400 });
    }
    const path = `${ctx.userId}/stories/${Date.now()}-${sanitizeFileName(file.name)}`;
    const { error: upErr } = await supabase.storage
      .from('lycanor-community')
      .upload(path, bytes, { contentType: file.type, upsert: false });
    if (!upErr) mediaPath = path;
  }

  const { data: story, error } = await supabase
    .from('stories')
    .insert({
      author_id: ctx.userId,
      title,
      caption,
      category,
      accent_color: accentColor,
      media_path: mediaPath,
      is_featured: ctx.role === 'admin',
    })
    .select('*')
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true, story });
}

export async function DELETE(req: Request) {
  const ctx = await getCurrentUserContext();
  if (!ctx.authenticated || !ctx.userId || !ctx.emailVerified) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Story ID required.' }, { status: 400 });

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });

  const q = supabase.from('stories').delete().eq('id', id);
  const { error } = ctx.role === 'admin' ? await q : await q.eq('author_id', ctx.userId);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
