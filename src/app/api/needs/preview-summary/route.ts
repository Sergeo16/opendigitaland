import { NextRequest, NextResponse } from 'next/server';
import { generateInlineSummary } from '@/lib/ai';
import { ensureLanguage } from '@/i18n/translations';
import { headers } from 'next/headers';

export async function POST(request: NextRequest) {
  try {
    const payload = await request.json();
    const acceptLanguage = headers().get('accept-language');
    const language = ensureLanguage(payload.language || acceptLanguage || 'fr');
    const result = await generateInlineSummary({ ...payload, language });
    return NextResponse.json({ summary: result.summary, aiModel: result.aiModel });
  } catch (error: any) {
    console.error('Error generating preview summary:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}


