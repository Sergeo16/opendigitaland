'use client';

import { useState, useEffect, useCallback } from 'react';
import type { Language } from '@/i18n/translations';

export function useTranslatedText(
  sourceText: string | null | undefined,
  targetLanguage: Language,
  options?: { enabled?: boolean }
) {
  const [translated, setTranslated] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const enabled = options?.enabled !== false;

  const needTranslation =
    enabled &&
    !!sourceText &&
    sourceText.trim().length > 0 &&
    targetLanguage !== 'fr';

  const fetchTranslation = useCallback(async () => {
    if (!sourceText?.trim() || targetLanguage === 'fr') {
      setTranslated(null);
      return;
    }
    setLoading(true);
    setError(false);
    try {
      const res = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: sourceText,
          targetLanguage,
        }),
      });
      const data = await res.json();
      if (res.ok && typeof data.translated === 'string') {
        setTranslated(data.translated);
      } else {
        setTranslated(sourceText);
        setError(true);
      }
    } catch {
      setTranslated(sourceText);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [sourceText, targetLanguage]);

  useEffect(() => {
    if (!needTranslation) {
      setTranslated(null);
      return;
    }
    fetchTranslation();
  }, [needTranslation, sourceText, targetLanguage, fetchTranslation]);

  const displayText =
    targetLanguage === 'fr' || !needTranslation
      ? sourceText ?? ''
      : loading
        ? (sourceText ?? '') // show original while loading, or a loading indicator
        : translated ?? sourceText ?? '';

  return {
    displayText,
    loading,
    error,
    isTranslated: !!translated && translated !== sourceText,
  };
}
