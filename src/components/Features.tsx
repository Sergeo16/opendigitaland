'use client';

import { motion } from 'framer-motion';
import { Brain, FileText, Globe, Sparkles } from 'lucide-react';
import { useLanguage } from '@/context/LanguageProvider';

export default function Features() {
  const { t } = useLanguage();

  const features = [
    {
      icon: Brain,
      title: t('features.items.multimodal.title'),
      description: t('features.items.multimodal.description'),
    },
    {
      icon: FileText,
      title: t('features.items.tailored.title'),
      description: t('features.items.tailored.description'),
    },
    {
      icon: Globe,
      title: t('features.items.multilingual.title'),
      description: t('features.items.multilingual.description'),
    },
    {
      icon: Sparkles,
      title: t('features.items.customizable.title'),
      description: t('features.items.customizable.description'),
    },
  ];

  return (
    <section id="features" className="py-20 bg-base-200">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-4">{t('features.title')}</h2>
          <p className="text-xl text-base-content/70">{t('features.subtitle')}</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="card bg-base-100 shadow-xl hover:shadow-2xl transition-shadow"
            >
              <div className="card-body items-center text-center">
                <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center mb-4">
                  <feature.icon className="w-8 h-8 text-primary" />
                </div>
                <h3 className="card-title text-2xl mb-2">{feature.title}</h3>
                <p className="text-base-content/70">{feature.description}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

