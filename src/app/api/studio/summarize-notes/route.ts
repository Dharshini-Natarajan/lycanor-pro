import { NextResponse } from 'next/server';
import mammoth from 'mammoth';
import { getCurrentUserContext } from '@/lib/auth/session';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { callConfiguredAi } from '@/lib/ai/provider';
import {
  ALLOWED_STUDY_MIMES,
  sanitizeFileName,
  sanitizePlainText,
  verifyFileMagicBytes,
} from '@/lib/security/validation';
import { checkRateLimit, getRequestClientKey } from '@/lib/security/rate-limit';

function extractPdfPrintableText(buffer: Buffer): string {
  // Safe lightweight text-stream extractor for text-based PDFs without native binaries
  const raw = buffer.toString('latin1');
  const matches = raw.match(/\(([^()\\]{3,200})\)/g) ?? [];
  const cleaned = matches
    .map((m) => m.slice(1, -1).replace(/[^\x20-\x7E]/g, ' '))
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
  return cleaned.slice(0, 24000);
}

export async function POST(req: Request) {
  const rl = checkRateLimit(getRequestClientKey(req, 'studio:notes'), 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: 'Too many summarisation requests.' }, { status: 429 });
  }

  const ctx = await getCurrentUserContext();
  if (!ctx.authenticated || !ctx.userId || !ctx.emailVerified) {
    return NextResponse.json({ error: 'Verified account required.' }, { status: 401 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });

  const formData = await req.formData().catch(() => null);
  if (!formData) {
    return NextResponse.json({ error: 'Multipart form data expected.' }, { status: 400 });
  }

  const title = sanitizePlainText(String(formData.get('title') || 'Study Notes'), 160);
  const folderName = sanitizePlainText(String(formData.get('folderName') || 'General'), 60);
  const topicTag = sanitizePlainText(String(formData.get('topicTag') || ''), 60) || null;
  const pastedText = sanitizePlainText(String(formData.get('pastedText') || ''), 30000);
  const file = formData.get('file');

  let extractedText = pastedText;
  let uploadedFileId: string | null = null;

  if (file instanceof File && file.size > 0) {
    if (file.size > 25 * 1024 * 1024) {
      return NextResponse.json({ error: 'File exceeds 25 MB limit.' }, { status: 400 });
    }
    if (!ALLOWED_STUDY_MIMES.has(file.type)) {
      return NextResponse.json(
        { error: 'Supported document formats: PDF, DOCX, TXT, and Markdown.' },
        { status: 400 }
      );
    }

    const arrayBuf = await file.arrayBuffer();
    const bytes = new Uint8Array(arrayBuf);
    if (!verifyFileMagicBytes(bytes, file.type)) {
      return NextResponse.json(
        { error: 'Uploaded file failed security content verification.' },
        { status: 400 }
      );
    }

    const safeName = sanitizeFileName(file.name);
    const storagePath = `${ctx.userId}/notes/${Date.now()}-${safeName}`;
    await supabase.storage
      .from('lycanor-study')
      .upload(storagePath, bytes, { contentType: file.type, upsert: false });

    const buf = Buffer.from(arrayBuf);
    if (file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      const result = await mammoth.extractRawText({ buffer: buf });
      extractedText = sanitizePlainText(result.value, 30000);
    } else if (file.type === 'application/pdf') {
      extractedText = extractPdfPrintableText(buf) || pastedText;
    } else {
      extractedText = sanitizePlainText(buf.toString('utf8'), 30000);
    }

    const { data: uploadedRow } = await supabase
      .from('uploaded_files')
      .insert({
        user_id: ctx.userId,
        folder_name: folderName,
        topic_tag: topicTag,
        file_name: safeName,
        mime_type: file.type,
        file_size: file.size,
        storage_path: storagePath,
        extracted_text: extractedText,
      })
      .select('id')
      .single();

    uploadedFileId = uploadedRow?.id ?? null;
  }

  if (!extractedText || extractedText.length < 30) {
    return NextResponse.json(
      {
        error:
          'Could not extract enough readable text from this file. For scanned PDFs, paste the text notes alongside the upload.',
      },
      { status: 400 }
    );
  }

  const aiRes = await callConfiguredAi({
    userId: ctx.userId,
    feature: 'notes_summary',
    jsonMode: true,
    systemPrompt:
      'You are LYCANOR Study Studio. Analyse the learner study document and return strictly valid JSON with keys: short_summary (string), detailed_summary (string), topic_notes (array of {topic, notes}), key_concepts (string[]), definitions (array of {term, definition}), examples (string[]), important_points (string[]), revision_notes (string), practice_questions (array of {question, answer}), flashcards (array of {front, back}).',
    userPrompt: `Title: ${title}\n\nStudy Material:\n${extractedText.slice(0, 18000)}`,
  });

  if (!aiRes.ok || !aiRes.content) {
    return NextResponse.json(
      {
        ok: false,
        configured: aiRes.configured,
        uploadedFileId,
        error: aiRes.error || 'Notes summarisation failed.',
      },
      { status: aiRes.configured ? 502 : 503 }
    );
  }

  let parsedSummary: Record<string, unknown>;
  try {
    parsedSummary = JSON.parse(aiRes.content) as Record<string, unknown>;
  } catch {
    parsedSummary = {
      short_summary: aiRes.content.slice(0, 400),
      detailed_summary: aiRes.content,
    };
  }

  const { data: savedSummary, error } = await supabase
    .from('document_summaries')
    .insert({
      user_id: ctx.userId,
      uploaded_file_id: uploadedFileId,
      title,
      short_summary: String(parsedSummary.short_summary || ''),
      detailed_summary: String(parsedSummary.detailed_summary || ''),
      topic_notes: Array.isArray(parsedSummary.topic_notes) ? parsedSummary.topic_notes : [],
      key_concepts: Array.isArray(parsedSummary.key_concepts) ? parsedSummary.key_concepts : [],
      definitions: Array.isArray(parsedSummary.definitions) ? parsedSummary.definitions : [],
      examples: Array.isArray(parsedSummary.examples) ? parsedSummary.examples : [],
      important_points: Array.isArray(parsedSummary.important_points)
        ? parsedSummary.important_points
        : [],
      revision_notes: String(parsedSummary.revision_notes || ''),
      practice_questions: Array.isArray(parsedSummary.practice_questions)
        ? parsedSummary.practice_questions
        : [],
      flashcards: Array.isArray(parsedSummary.flashcards) ? parsedSummary.flashcards : [],
    })
    .select('*')
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  return NextResponse.json({ ok: true, configured: true, summary: savedSummary });
}
