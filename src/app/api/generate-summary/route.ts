import { NextRequest, NextResponse } from 'next/server';
import { generateInlineSummary } from '@/lib/ai';
import { ensureLanguage } from '@/i18n/translations';
import { headers } from 'next/headers';

export async function POST(request: NextRequest) {
  try {
    const payload = await request.json();
    
    // Valider les données d'entrée
    if (!payload || typeof payload !== 'object') {
      return NextResponse.json(
        { error: 'Invalid request payload' },
        { status: 400 }
      );
    }

    // Déterminer la langue
    const acceptLanguage = headers().get('accept-language');
    const language = ensureLanguage(payload.language || acceptLanguage || 'fr');

    // Générer le résumé (avec amélioration itérative si previousSummary fourni)
    const result = await generateInlineSummary({
      ...payload,
      language,
      previousSummary: payload.previousSummary || null,
      iteration: payload.iteration || 0,
    });

    return NextResponse.json({
      summary: result.summary,
      aiModel: result.aiModel,
    });
  } catch (error: any) {
    console.error('[API] Error generating summary:', error);
    
    // Gestion spécifique des erreurs OpenAI
    let errorMessage = 'Erreur lors de la génération du résumé';
    let statusCode = 500;
    
    if (error.message?.includes('429') || error.message?.includes('quota')) {
      errorMessage = 'Quota OpenAI dépassé. Veuillez vérifier votre plan et vos factures sur https://platform.openai.com/account/billing';
      statusCode = 429;
    } else if (error.message?.includes('401') || error.message?.includes('Invalid API key')) {
      errorMessage = 'Clé API OpenAI invalide. Veuillez vérifier votre configuration.';
      statusCode = 401;
    } else if (error.message?.includes('rate limit')) {
      errorMessage = 'Limite de requêtes atteinte. Veuillez réessayer dans quelques instants.';
      statusCode = 429;
    } else {
      errorMessage = error.message || 'Erreur interne lors de la génération du résumé';
    }
    
    return NextResponse.json(
      {
        error: errorMessage,
        summary: null,
      },
      { status: statusCode }
    );
  }
}
