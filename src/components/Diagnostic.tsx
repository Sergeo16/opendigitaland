'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { FileText, ArrowRight } from 'lucide-react';
import { useLanguage } from '@/context/LanguageProvider';

export default function Diagnostic() {
  const { t } = useLanguage();

  return (
    <section id="diagnostic" className="py-20 bg-gradient-to-br from-primary/10 via-secondary/10 to-accent/10">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="card bg-base-100 shadow-2xl max-w-4xl mx-auto"
        >
          <div className="card-body text-center">
            <FileText className="w-16 h-16 text-primary mx-auto mb-4" />
            <h2 className="text-4xl font-bold mb-4">{t('diagnostic.title')}</h2>
            <p className="text-xl text-base-content/70 mb-8">
              {t('diagnostic.subtitle')}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/submit" className="btn btn-primary btn-lg">
                {t('diagnostic.startNow')}
                <ArrowRight className="w-5 h-5 ml-2" />
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

