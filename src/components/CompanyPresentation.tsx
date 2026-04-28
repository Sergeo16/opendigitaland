'use client';

import { motion } from 'framer-motion';
import { Building2, Target, Heart, Award } from 'lucide-react';
import { useLanguage } from '@/context/LanguageProvider';
import type { I18nString, I18nStringArray } from '@/lib/publicSettings';
import { getI18nString, getI18nStringArray } from '@/lib/publicSettings';
import { useTranslatedText } from '@/hooks/useTranslatedText';
import type { Language } from '@/i18n/translations';

type CompanyData = {
  name: I18nString;
  tagline: I18nString;
  description: I18nString;
  story: I18nString;
  values: I18nStringArray;
  image: string | null;
  slogan: I18nString;
};

function useLocalizedBlock(
  companyBlock: I18nString,
  language: Language
): { text: string; loading: boolean } {
  const hasNative = typeof companyBlock[language] === 'string' && (companyBlock[language] as string).trim();
  const sourceFr = typeof companyBlock.fr === 'string' ? companyBlock.fr : '';
  const needTranslate = language !== 'fr' && !hasNative && sourceFr.length > 0;
  const { displayText, loading } = useTranslatedText(
    needTranslate ? sourceFr : null,
    language,
    { enabled: needTranslate }
  );
  if (language === 'fr' || hasNative) {
    return { text: getI18nString(companyBlock, language), loading: false };
  }
  return { text: needTranslate ? displayText : getI18nString(companyBlock, language), loading };
}

export default function CompanyPresentation({ company }: { company: CompanyData }) {
  const { t, language } = useLanguage();

  const name = getI18nString(company.name, language);
  const tagline = getI18nString(company.tagline, language);
  const slogan = getI18nString(company.slogan, language);
  const values = getI18nStringArray(company.values, language);

  const { text: description, loading: descriptionLoading } = useLocalizedBlock(company.description, language);
  const { text: story, loading: storyLoading } = useLocalizedBlock(company.story, language);

  const valueIcons = [Target, Heart, Award, Building2];

  return (
    <section id="company" className="py-20 bg-gradient-to-br from-primary/5 via-base-100 to-secondary/5">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Contenu texte */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary">
              <Building2 className="w-4 h-4" />
              <span className="text-sm font-medium">{t('company.aboutUs')}</span>
            </div>
            <h2 className="text-4xl md:text-5xl font-bold">
              {name}
            </h2>
            <p className="text-xl text-primary font-medium">{tagline}</p>
            {slogan && (
              <p className="text-lg text-base-content/80 italic">&quot;{slogan}&quot;</p>
            )}
            <p className="text-base-content/80 leading-relaxed">
              {description}
              {descriptionLoading && (
                <span className="inline-block ml-2 text-xs text-base-content/50 animate-pulse">…</span>
              )}
            </p>

            {(story || storyLoading) && (
              <div className="pt-4 border-t border-base-300">
                <p className="text-base-content/70 whitespace-pre-line">
                  {story}
                  {storyLoading && (
                    <span className="inline-block ml-2 text-xs text-base-content/50 animate-pulse">…</span>
                  )}
                </p>
              </div>
            )}

            {values.length > 0 && (
              <div className="pt-6">
                <h3 className="text-lg font-semibold mb-4">{t('company.ourValues')}</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {values.map((value, i) => {
                    const Icon = valueIcons[i % valueIcons.length];
                    return (
                      <motion.div
                        key={`${value}-${i}`}
                        initial={{ opacity: 0, y: 10 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: i * 0.1 }}
                        className="flex items-center gap-3 p-3 rounded-lg bg-base-200/80 hover:bg-base-200 transition-colors"
                      >
                        <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                          <Icon className="w-5 h-5 text-primary" />
                        </div>
                        <span className="font-medium">{value}</span>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            )}
          </motion.div>

          {/* Image ou illustration */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="relative"
          >
            {company.image ? (
              <div className="aspect-square rounded-2xl overflow-hidden shadow-2xl">
                <img
                  src={company.image}
                  alt={name}
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <div className="aspect-square rounded-2xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
                <div className="text-center p-8">
                  <Building2 className="w-24 h-24 mx-auto text-primary/40 mb-4" />
                  <p className="text-2xl font-bold text-base-content/60">{name}</p>
                  <p className="text-base-content/50">{tagline}</p>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
