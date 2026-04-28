'use client';

import Link from 'next/link';
import { useLanguage } from '@/context/LanguageProvider';

export default function NotFoundContent() {
  const { t } = useLanguage();

  return (
    <div className="container mx-auto px-4 py-20 text-center">
      <h1 className="text-6xl font-bold mb-4">404</h1>
      <p className="text-2xl mb-8">{t('common.notFound')}</p>
      <Link href="/" className="btn btn-primary">
        {t('common.backHome')}
      </Link>
    </div>
  );
}
