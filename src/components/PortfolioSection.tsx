'use client';

import { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Trophy, ExternalLink, Sparkles, Video, Github, X } from 'lucide-react';
import { useLanguage } from '@/context/LanguageProvider';
import { getI18nString, parsePortfolioI18n } from '@/lib/publicSettings';

const DESCRIPTION_EXPAND_THRESHOLD = 120;

function hasContent(s: string | null | undefined): s is string {
  return typeof s === 'string' && s.trim() !== '';
}

type PortfolioItem = {
  id: string;
  title: string;
  description: string;
  imageUrl: string | null;
  category: string | null;
  clientName: string | null;
  technologies: string | null;
  projectLink: string | null;
  demoVideo: string | null;
  githubRepo: string | null;
};

type ModalData = {
  item: PortfolioItem;
  title: string;
  description: string;
  category: string | null;
  clientName: string | null;
  technologies: string | null;
};

export default function PortfolioSection({ items }: { items: PortfolioItem[] }) {
  const { t, language } = useLanguage();
  const [modalData, setModalData] = useState<ModalData | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (modalData) dialog.showModal();
    else dialog.close();
  }, [modalData]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onClose = () => setModalData(null);
    dialog.addEventListener('close', onClose);
    return () => dialog.removeEventListener('close', onClose);
  }, []);

  const openDetails = (item: PortfolioItem) => {
    const titleI18n = parsePortfolioI18n(item.title);
    const descI18n = parsePortfolioI18n(item.description);
    const categoryI18n = hasContent(item.category) ? parsePortfolioI18n(item.category) : null;
    const clientI18n = hasContent(item.clientName) ? parsePortfolioI18n(item.clientName) : null;
    const techI18n = hasContent(item.technologies) ? parsePortfolioI18n(item.technologies) : null;
    const category = categoryI18n ? getI18nString(categoryI18n, language).trim() || null : null;
    const clientName = clientI18n ? getI18nString(clientI18n, language).trim() || null : null;
    const technologies = techI18n ? getI18nString(techI18n, language).trim() || null : null;
    setModalData({
      item,
      title: getI18nString(titleI18n, language),
      description: getI18nString(descI18n, language),
      category: hasContent(category) ? category : null,
      clientName: hasContent(clientName) ? clientName : null,
      technologies: hasContent(technologies) ? technologies : null,
    });
  };

  if (items.length === 0) return null;

  return (
    <section id="portfolio" className="py-20 bg-base-200">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary mb-4">
            <Trophy className="w-4 h-4" />
            <span className="text-sm font-medium">{t('portfolio.badge')}</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold mb-4">{t('portfolio.title')}</h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {items.map((item, index) => {
            const titleI18n = parsePortfolioI18n(item.title);
            const descI18n = parsePortfolioI18n(item.description);
            const title = getI18nString(titleI18n, language);
            const description = getI18nString(descI18n, language);
            const categoryI18n = hasContent(item.category) ? parsePortfolioI18n(item.category) : null;
            const category = categoryI18n ? getI18nString(categoryI18n, language).trim() : null;
            const clientI18n = hasContent(item.clientName) ? parsePortfolioI18n(item.clientName) : null;
            const clientName = clientI18n ? getI18nString(clientI18n, language).trim() : null;
            const techI18n = hasContent(item.technologies) ? parsePortfolioI18n(item.technologies) : null;
            const technologies = techI18n ? getI18nString(techI18n, language).trim() : null;
            return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className="card bg-base-100 shadow-xl hover:shadow-2xl transition-all duration-300 overflow-hidden group"
            >
              <figure className="relative aspect-video bg-base-300">
                {item.imageUrl ? (
                  <img
                    src={item.imageUrl}
                    alt={title}
                    className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Sparkles className="w-16 h-16 text-primary/30" />
                  </div>
                )}
                {hasContent(category) && (
                  <div className="absolute top-3 left-3">
                    <span className="badge badge-primary badge-sm">{category}</span>
                  </div>
                )}
              </figure>
              <div className="card-body">
                <h3 className="card-title text-lg">{title}</h3>
                {hasContent(clientName) && (
                  <p className="text-sm text-base-content/60">{t('portfolio.clientLabel')}: {clientName}</p>
                )}
                <div className="text-base-content/70">
                  <p className="line-clamp-3">{description}</p>
                  {description.length > DESCRIPTION_EXPAND_THRESHOLD && (
                    <button
                      type="button"
                      onClick={() => openDetails(item)}
                      className="link link-primary link-hover text-sm mt-1"
                    >
                      {t('portfolio.seeMore')}
                    </button>
                  )}
                </div>
                {hasContent(technologies) && (
                  <p className="text-xs text-primary font-mono">{technologies}</p>
                )}
                {(hasContent(item.projectLink) || hasContent(item.demoVideo) || hasContent(item.githubRepo)) && (
                  <div className="card-actions flex-wrap justify-end gap-2 mt-2">
                    {hasContent(item.projectLink) && (
                      <a
                        href={item.projectLink!}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-sm btn-outline btn-primary gap-1"
                      >
                        <ExternalLink className="w-4 h-4" />
                        {t('portfolio.viewProject')}
                      </a>
                    )}
                    {hasContent(item.demoVideo) && (
                      <a
                        href={item.demoVideo!.startsWith('http') ? item.demoVideo! : item.demoVideo!}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-sm btn-outline gap-1"
                      >
                        <Video className="w-4 h-4" />
                        {t('portfolio.viewDemoVideo')}
                      </a>
                    )}
                    {hasContent(item.githubRepo) && (
                      <a
                        href={item.githubRepo!}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-sm btn-outline gap-1"
                      >
                        <Github className="w-4 h-4" />
                        {t('portfolio.viewGithub')}
                      </a>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          );
          })}
        </div>
      </div>

      {/* Modal détails */}
      <dialog ref={dialogRef} className="modal" onCancel={() => setModalData(null)}>
        <div className="modal-box max-w-2xl max-h-[90vh] overflow-y-auto relative">
          <form method="dialog" className="absolute top-2 right-2 z-10">
            <button type="submit" className="btn btn-ghost btn-sm btn-circle" aria-label="Fermer">
              <X className="w-5 h-5" />
            </button>
          </form>
          {modalData && (
            <>
              {hasContent(modalData.item.imageUrl) && (
                <figure className="relative aspect-video rounded-lg overflow-hidden bg-base-300 mb-4">
                  <img
                    src={modalData.item.imageUrl}
                    alt={modalData.title}
                    className="object-cover w-full h-full"
                  />
                  {hasContent(modalData.category) && (
                    <div className="absolute top-3 left-3">
                      <span className="badge badge-primary badge-sm">{modalData.category}</span>
                    </div>
                  )}
                </figure>
              )}
              <h3 className="text-xl font-bold mb-2">{modalData.title}</h3>
              {hasContent(modalData.clientName) && (
                <p className="text-sm text-base-content/60 mb-3">
                  {t('portfolio.clientLabel')}: {modalData.clientName}
                </p>
              )}
              <p className="text-base-content/70 whitespace-pre-wrap mb-4">{modalData.description}</p>
              {hasContent(modalData.technologies) && (
                <p className="text-sm text-primary font-mono mb-4">{modalData.technologies}</p>
              )}
              {(hasContent(modalData.item.projectLink) || hasContent(modalData.item.demoVideo) || hasContent(modalData.item.githubRepo)) && (
                <div className="flex flex-wrap gap-2">
                  {hasContent(modalData.item.projectLink) && (
                    <a
                      href={modalData.item.projectLink!}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-sm btn-primary gap-1"
                    >
                      <ExternalLink className="w-4 h-4" />
                      {t('portfolio.viewProject')}
                    </a>
                  )}
                  {hasContent(modalData.item.demoVideo) && (
                    <a
                      href={modalData.item.demoVideo!.startsWith('http') ? modalData.item.demoVideo! : modalData.item.demoVideo!}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-sm btn-outline gap-1"
                    >
                      <Video className="w-4 h-4" />
                      {t('portfolio.viewDemoVideo')}
                    </a>
                  )}
                  {hasContent(modalData.item.githubRepo) && (
                    <a
                      href={modalData.item.githubRepo!}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-sm btn-outline gap-1"
                    >
                      <Github className="w-4 h-4" />
                      {t('portfolio.viewGithub')}
                    </a>
                  )}
                </div>
              )}
            </>
          )}
        </div>
        <form method="dialog" className="modal-backdrop bg-black/50">
          <button type="submit">Fermer</button>
        </form>
      </dialog>
    </section>
  );
}
