import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUserContext } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { sanitizePlainText } from '@/lib/security/validation';

const noteSchema = z.object({
  action: z.literal('save_note'),
  title: z.string().min(2).max(160),
  content: z.string().min(2).max(12000),
  folderName: z.string().max(60).default('General'),
  topicTag: z.string().max(60).optional(),
  isBookmarked: z.boolean().optional(),
});

const reviewSchema = z.object({
  action: z.literal('mark_reviewed'),
  noteId: z.string().uuid(),
  currentIntervalDays: z.number().int().min(1).max(180).default(1),
});

const bookmarkResourceSchema = z.object({
  action: z.literal('bookmark_resource'),
  title: z.string().min(2).max(160),
  url: z.string().url().optional().or(z.literal('')),
  folderName: z.string().max(60).default('Bookmarks'),
  topicTag: z.string().max(60).optional(),
  notes: z.string().max(1000).optional(),
});

const postSchema = z.discriminatedUnion('action', [
  noteSchema,
  reviewSchema,
  bookmarkResourceSchema,
]);

export async function GET() {
  const ctx = await getCurrentUserContext();
  if (!ctx.authenticated || !ctx.userId || !ctx.emailVerified) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });

  const [filesRes, docSumRes, vidSumRes, notesRes, resRes] = await Promise.all([
    supabase
      .from('uploaded_files')
      .select('id, folder_name, topic_tag, file_name, mime_type, file_size, created_at')
      .eq('user_id', ctx.userId)
      .order('created_at', { ascending: false }),
    supabase
      .from('document_summaries')
      .select('*')
      .eq('user_id', ctx.userId)
      .order('created_at', { ascending: false }),
    supabase
      .from('video_summaries')
      .select('*')
      .eq('user_id', ctx.userId)
      .order('created_at', { ascending: false }),
    supabase
      .from('personal_notes')
      .select('*')
      .eq('user_id', ctx.userId)
      .order('updated_at', { ascending: false }),
    supabase
      .from('saved_resources')
      .select('*')
      .eq('user_id', ctx.userId)
      .order('created_at', { ascending: false }),
  ]);

  return NextResponse.json({
    uploadedFiles: filesRes.data ?? [],
    documentSummaries: docSumRes.data ?? [],
    videoSummaries: vidSumRes.data ?? [],
    personalNotes: notesRes.data ?? [],
    savedResources: resRes.data ?? [],
  });
}

export async function POST(req: Request) {
  const ctx = await getCurrentUserContext();
  if (!ctx.authenticated || !ctx.userId || !ctx.emailVerified) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const parsed = postSchema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid library payload.' }, { status: 400 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });

  const data = parsed.data;

  if (data.action === 'save_note') {
    const nextReview = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);
    const { data: note, error } = await supabase
      .from('personal_notes')
      .insert({
        user_id: ctx.userId,
        title: sanitizePlainText(data.title, 160),
        content: sanitizePlainText(data.content, 12000),
        folder_name: sanitizePlainText(data.folderName, 60),
        topic_tag: data.topicTag ? sanitizePlainText(data.topicTag, 60) : null,
        is_bookmarked: Boolean(data.isBookmarked),
        next_review_date: nextReview,
        repetition_interval_days: 1,
      })
      .select('*')
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true, note });
  }

  if (data.action === 'mark_reviewed') {
    const nextInterval = Math.min(60, data.currentIntervalDays * 2);
    const nextDate = new Date(Date.now() + nextInterval * 86_400_000).toISOString().slice(0, 10);
    const { error } = await supabase
      .from('personal_notes')
      .update({
        repetition_interval_days: nextInterval,
        next_review_date: nextDate,
        updated_at: new Date().toISOString(),
      })
      .eq('id', data.noteId)
      .eq('user_id', ctx.userId);

    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true, nextReviewDate: nextDate });
  }

  if (data.action === 'bookmark_resource') {
    const { error } = await supabase.from('saved_resources').insert({
      user_id: ctx.userId,
      title: sanitizePlainText(data.title, 160),
      url: data.url || null,
      folder_name: sanitizePlainText(data.folderName, 60),
      topic_tag: data.topicTag ? sanitizePlainText(data.topicTag, 60) : null,
      notes: data.notes ? sanitizePlainText(data.notes, 1000) : null,
    });
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: 'Unsupported action.' }, { status: 400 });
}

export async function DELETE(req: Request) {
  const ctx = await getCurrentUserContext();
  if (!ctx.authenticated || !ctx.userId || !ctx.emailVerified) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const type = searchParams.get('type');
  const id = searchParams.get('id');
  if (!id || !type) {
    return NextResponse.json({ error: 'Missing type or id.' }, { status: 400 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });

  const table =
    type === 'note'
      ? 'personal_notes'
      : type === 'resource'
      ? 'saved_resources'
      : type === 'doc_summary'
      ? 'document_summaries'
      : type === 'video_summary'
      ? 'video_summaries'
      : null;

  if (!table) return NextResponse.json({ error: 'Invalid item type.' }, { status: 400 });

  const { error } = await supabase.from(table).delete().eq('id', id).eq('user_id', ctx.userId);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
