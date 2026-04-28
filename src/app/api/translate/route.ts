import { NextRequest, NextResponse } from 'next/server';
import openaiClient from '@/lib/openaiClient';
import { ensureLanguage } from '@/i18n/translations';
import type { Language } from '@/i18n/translations';

const LANGUAGE_NAMES: Record<Language, string> = {
  fr: 'French',
  en: 'English',
  de: 'German',
  zh: 'Chinese',
};

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const text = typeof body.text === 'string' ? body.text.trim() : '';
    const targetLang = ensureLanguage(body.targetLanguage || body.target);

    if (!text) {
      return NextResponse.json({ error: 'Missing text' }, { status: 400 });
    }

    const targetLanguageName = LANGUAGE_NAMES[targetLang];

    if (!openaiClient) {
      return NextResponse.json(
        { error: 'Translation service unavailable', translated: text },
        { status: 503 }
      );
    }

    const response = await openaiClient.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `You are a professional translator. Translate the following text into ${targetLanguageName}. Preserve the meaning, tone, and formatting (paragraphs, line breaks). Do not add any comment or explanation. Reply only with the translation.`,
        },
        {
          role: 'user',
          content: text,
        },
      ],
      temperature: 0.3,
      max_tokens: 4096,
    });

    const translated =
      response.choices?.[0]?.message?.content?.trim() || text;

    return NextResponse.json({ translated });
  } catch (error: unknown) {
    console.error('[Translate API]', error);
    const message = error instanceof Error ? error.message : 'Translation failed';
    return NextResponse.json(
      { error: message, translated: null },
      { status: 500 }
    );
  }
}
