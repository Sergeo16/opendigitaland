'use client';

import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { useTypewriter } from 'react-simple-typewriter';
import { useLanguage } from '@/context/LanguageProvider';
import { getI18nString } from '@/lib/publicSettings';
import type { I18nString } from '@/lib/publicSettings';

export default function Hero({ company }: { company?: { name: I18nString } }) {
  const { t, language } = useLanguage();
  const companyName = company?.name ? getI18nString(company.name, language) : 'Open Digital Land';
  const [text] = useTypewriter({
    words: [t('hero.typewriter1'), t('hero.typewriter2')],
    loop: true,
    typeSpeed: 70,
    deleteSpeed: 50,
    delaySpeed: 2000,
  });

  return (
    <section className="hero min-h-screen bg-gradient-to-br from-base-100 via-base-200 to-base-300">
      <div className="hero-content text-center">
        <div className="max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-5xl md:text-7xl font-bold mb-6">
              <span className="bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
                {companyName.startsWith('💎') ? companyName : `💎 ${companyName}`}
              </span>
            </h1>
            <p className="text-2xl md:text-3xl mb-8 text-base-content/80 min-h-[3rem]">
              {text}
              <span className="animate-pulse">_</span>
            </p>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-col sm:flex-row gap-4 justify-center items-center"
            >
              <Link href="/submit" className="btn btn-primary btn-lg group">
                {t('hero.ctaPrimary')}
                <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link href="/#how-it-works" className="btn btn-outline btn-lg">
                {t('hero.ctaSecondary')}
              </Link>
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="mt-16 flex justify-center"
          >
            <Sparkles className="w-16 h-16 text-primary animate-pulse" />
          </motion.div>
        </div>
      </div>
    </section>
  );
}

