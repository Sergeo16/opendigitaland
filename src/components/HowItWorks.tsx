'use client';

import { motion } from 'framer-motion';
import { Upload, Brain, FileCheck, Mail } from 'lucide-react';
import { useLanguage } from '@/context/LanguageProvider';

export default function HowItWorks() {
  const { t } = useLanguage();

  const steps = [
    {
      icon: Upload,
      title: t('howItWorks.steps.one.title'),
      description: t('howItWorks.steps.one.description'),
    },
    {
      icon: Brain,
      title: t('howItWorks.steps.two.title'),
      description: t('howItWorks.steps.two.description'),
    },
    {
      icon: FileCheck,
      title: t('howItWorks.steps.three.title'),
      description: t('howItWorks.steps.three.description'),
    },
    {
      icon: Mail,
      title: t('howItWorks.steps.four.title'),
      description: t('howItWorks.steps.four.description'),
    },
  ];

  return (
    <section id="how-it-works" className="py-20 bg-base-100">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-4">{t('howItWorks.title')}</h2>
          <p className="text-xl text-base-content/70">{t('howItWorks.subtitle')}</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="relative"
            >
              <div className="card bg-base-200 shadow-xl h-full">
                <div className="card-body items-center text-center">
                  <div className="w-20 h-20 rounded-full bg-primary flex items-center justify-center mb-4 relative">
                    <step.icon className="w-10 h-10 text-primary-content" />
                    <div className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-sm font-bold">
                      {index + 1}
                    </div>
                  </div>
                  <h3 className="card-title text-xl mb-2">{step.title}</h3>
                  <p className="text-base-content/70">{step.description}</p>
                </div>
              </div>
              {index < steps.length - 1 && (
                <div className="hidden lg:block absolute top-1/2 -right-4 transform -translate-y-1/2">
                  <div className="w-8 h-0.5 bg-primary"></div>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

