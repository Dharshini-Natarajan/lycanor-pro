import { createServerSupabaseClient } from '@/lib/supabase/server';

export interface AiCallOptions {
  userId: string;
  feature: 'lyca' | 'notes_summary' | 'video_summary' | 'skill_eval';
  systemPrompt: string;
  userPrompt: string;
  maxTokens?: number;
  jsonMode?: boolean;
}

export interface AiCallResult {
  ok: boolean;
  configured: boolean;
  provider: string;
  content?: string;
  error?: string;
}

export function isAiConfigured(): { configured: boolean; provider: string; model: string } {
  const provider = process.env.AI_PROVIDER || 'gemini';
  const apiKey = process.env.AI_API_KEY;
  const model = process.env.AI_MODEL || (provider === 'gemini' ? 'gemini-2.5-flash' : 'gpt-4o-mini');
  const configured = Boolean(apiKey && !apiKey.includes('your-ai-api-key'));
  return { configured, provider, model };
}

export async function callConfiguredAi(options: AiCallOptions): Promise<AiCallResult> {
  const { configured, provider, model } = isAiConfigured();
  const apiKey = process.env.AI_API_KEY;
  const dailyLimit = Number(process.env.AI_DAILY_REQUEST_LIMIT || '40');

  if (!configured || !apiKey) {
    return {
      ok: false,
      configured: false,
      provider,
      error:
        'AI service is not configured yet. Set AI_PROVIDER, AI_API_KEY, and AI_MODEL in your server environment variables.',
    };
  }

  // Enforce per-user daily AI usage limit in Supabase when configured
  const supabase = await createServerSupabaseClient();
  if (supabase) {
    const startOfDay = new Date();
    startOfDay.setUTCHours(0, 0, 0, 0);
    const { count } = await supabase
      .from('ai_usage_records')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', options.userId)
      .gte('created_at', startOfDay.toISOString());

    if ((count ?? 0) >= dailyLimit) {
      return {
        ok: false,
        configured: true,
        provider,
        error: `Daily AI study limit (${dailyLimit} requests) reached. Please try again tomorrow.`,
      };
    }
  }

  try {
    let text = '';
    let tokensUsed = 0;

    if (provider === 'gemini') {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model
      )}:generateContent`;

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: options.systemPrompt }] },
          contents: [{ role: 'user', parts: [{ text: options.userPrompt }] }],
          generationConfig: {
            maxOutputTokens: options.maxTokens ?? 1800,
            temperature: 0.4,
            ...(options.jsonMode ? { responseMimeType: 'application/json' } : {}),
          },
        }),
      });

      if (!res.ok) {
        const errBody = await res.text();
        throw new Error(`Gemini API returned ${res.status}: ${errBody.slice(0, 200)}`);
      }

      const data = (await res.json()) as {
        candidates?: { content?: { parts?: { text?: string }[] } }[];
        usageMetadata?: { totalTokenCount?: number };
      };
      text = data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
      tokensUsed = data.usageMetadata?.totalTokenCount ?? 0;
    } else {
      const baseUrl = (process.env.AI_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, '');
      const res = await fetch(`${baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: options.systemPrompt },
            { role: 'user', content: options.userPrompt },
          ],
          max_tokens: options.maxTokens ?? 1800,
          temperature: 0.4,
          ...(options.jsonMode ? { response_format: { type: 'json_object' } } : {}),
        }),
      });

      if (!res.ok) {
        const errBody = await res.text();
        throw new Error(`AI API returned ${res.status}: ${errBody.slice(0, 200)}`);
      }

      const data = (await res.json()) as {
        choices?: { message?: { content?: string } }[];
        usage?: { total_tokens?: number };
      };
      text = data.choices?.[0]?.message?.content ?? '';
      tokensUsed = data.usage?.total_tokens ?? 0;
    }

    if (supabase) {
      await supabase.from('ai_usage_records').insert({
        user_id: options.userId,
        feature: options.feature,
        tokens_used: tokensUsed,
        provider,
        status: 'success',
      });
    }

    return {
      ok: true,
      configured: true,
      provider,
      content: text,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected AI service error';
    if (supabase) {
      await supabase.from('ai_usage_records').insert({
        user_id: options.userId,
        feature: options.feature,
        tokens_used: 0,
        provider,
        status: 'error',
      });
    }
    return {
      ok: false,
      configured: true,
      provider,
      error: message,
    };
  }
}
