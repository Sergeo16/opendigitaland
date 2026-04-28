'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Phone, Mail, AlertCircle, Download } from 'lucide-react';
import { formatDateTime } from '@/lib/utils';
import { useLanguage } from '@/context/LanguageProvider';
import { generateSubmissionRecapPDF } from '@/lib/recap';

interface NeedDetailsProps {
  need: any;
}

export default function NeedDetails({ need: initialNeed }: NeedDetailsProps) {
  const { t, language } = useLanguage();
  const [need, setNeed] = useState(initialNeed);
  const [isPolling, setIsPolling] = useState(false);

  // Polling pour mettre à jour le score automatiquement
  useEffect(() => {
    let pollInterval: NodeJS.Timeout | null = null;
    let timeout: NodeJS.Timeout | null = null;
    
    // Fonction pour vérifier le statut
    const checkStatus = async (): Promise<boolean> => {
      try {
        const response = await fetch(`/api/needs/${need.id}/status`, {
          cache: 'no-store',
          headers: {
            'Cache-Control': 'no-cache',
          },
        });
        if (response.ok) {
          const data = await response.json();
          
          // Toujours mettre à jour le state avec les données les plus récentes
          setNeed((prev: any) => {
            // Ne mettre à jour que si quelque chose a réellement changé
            if (
              prev.status !== data.status ||
              prev.confidenceScore !== data.confidenceScore
            ) {
              return {
                ...prev,
                status: data.status,
                confidenceScore: data.confidenceScore,
                updatedAt: data.updatedAt,
              };
            }
            return prev;
          });

          // Retourner true si on doit continuer le polling
          return data.status === 'PENDING' || data.status === 'PROCESSING';
        }
      } catch (error) {
        console.error('Error polling need status:', error);
      }
      return false; // Arrêter en cas d'erreur
    };

    // Vérification immédiate au montage
    const startPolling = async () => {
      const shouldContinue = await checkStatus();
      
      if (!shouldContinue) {
        setIsPolling(false);
        return;
      }

      setIsPolling(true);
      
      // Puis polling régulier toutes les 1.5 secondes
      pollInterval = setInterval(async () => {
        const continuePolling = await checkStatus();
        if (!continuePolling) {
          if (pollInterval) clearInterval(pollInterval);
          setIsPolling(false);
        }
      }, 1500);

      // Arrêter le polling après 5 minutes maximum
      timeout = setTimeout(() => {
        if (pollInterval) clearInterval(pollInterval);
        setIsPolling(false);
      }, 5 * 60 * 1000);
    };

    startPolling();

    // Nettoyage
    return () => {
      if (pollInterval) clearInterval(pollInterval);
      if (timeout) clearTimeout(timeout);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [need.id]); // Ne dépendre que de l'ID pour éviter les re-renders inutiles

  const confidenceColor =
    (need.confidenceScore || 0) >= 0.8
      ? 'success'
      : (need.confidenceScore || 0) >= 0.6
      ? 'warning'
      : 'error';

  const handleDownloadRecap = async () => {
    try {
      // Utiliser le need mis à jour avec le score
      const pdfBlob = await generateSubmissionRecapPDF(need, language as 'fr' | 'en');
      const url = URL.createObjectURL(pdfBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `recap-soumission-${need.id}-${Date.now()}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Erreur lors de la génération du PDF:', error);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card bg-base-100 shadow-xl"
      >
        <div className="card-body">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-start gap-4 mb-4">
            <div className="flex-1 min-w-0">
              <h1 className="text-2xl sm:text-3xl font-bold mb-2 break-words">{t('needDetails.title')}</h1>
              <p className="text-sm sm:text-base text-base-content/70" suppressHydrationWarning>
                {t('needDetails.submittedOn', { date: formatDateTime(need.createdAt) })}
              </p>
            </div>
            <div className="flex flex-col xs:flex-row items-start xs:items-center gap-2 xs:gap-3 flex-shrink-0">
              <div
                className={`badge badge-lg whitespace-nowrap text-xs sm:text-sm px-2 sm:px-3 ${
                  isPolling ? 'opacity-70 animate-pulse' : ''
                }`}
                data-theme={confidenceColor}
              >
                {need.status === 'PENDING' || need.status === 'PROCESSING'
                  ? t('needDetails.scoreCalculating', undefined, 'Calcul en cours...')
                  : t('needDetails.score', {
                      score: ((need.confidenceScore || 0) * 100).toFixed(0),
                    })}
              </div>
              <button
                onClick={handleDownloadRecap}
                className="btn btn-primary btn-sm whitespace-nowrap text-xs sm:text-sm"
                title={t('needDetails.downloadRecap')}
              >
                <Download className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
                <span className="hidden xs:inline">{t('needDetails.downloadRecap')}</span>
                <span className="xs:hidden">{t('needDetails.downloadRecapShort', undefined, 'Télécharger')}</span>
              </button>
            </div>
          </div>

          <div className="divider"></div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="flex items-center gap-2">
              <Mail className="w-5 h-5 text-primary" />
              <span>{need.email}</span>
            </div>
            {need.name && (
              <div className="flex items-center gap-2">
                <span className="font-semibold">{t('needForm.review.name')}:</span>
                <span>{need.name}</span>
              </div>
            )}
            {need.phone && (
              <div className="flex items-center gap-2">
                <Phone className="w-5 h-5 text-primary" />
                <span>{need.phone}</span>
              </div>
            )}
            {need.budget && (
              <div>
                <span className="font-semibold">{t('needDetails.budget')}:</span> {need.budget}
              </div>
            )}
            {need.deadline && (
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-primary" />
                <span>{need.deadline}</span>
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div>
              <h3 className="font-bold text-lg mb-2">{t('needDetails.problem')}</h3>
              <p className="text-base-content/80 whitespace-pre-wrap">{need.problem}</p>
            </div>

            {need.currentSituation && (
              <div>
                <h3 className="font-bold text-lg mb-2">{t('needDetails.currentSituation')}</h3>
                <p className="text-base-content/80 whitespace-pre-wrap">{need.currentSituation}</p>
              </div>
            )}

            {need.desiredSolution && (
              <div>
                <h3 className="font-bold text-lg mb-2">{t('needDetails.desiredSolution')}</h3>
                <p className="text-base-content/80 whitespace-pre-wrap">{need.desiredSolution}</p>
              </div>
            )}
          </div>
        </div>
      </motion.div>

      {need.status === 'PENDING' && (
        <div className="alert alert-info">
          <span>{t('needDetails.pending')}</span>
        </div>
      )}

      {need.status === 'REVIEW_REQUIRED' && (
        <div className="alert alert-warning">
          <AlertCircle className="w-5 h-5" />
          <span>
            {t('needDetails.reviewRequired')}
          </span>
        </div>
      )}
    </div>
  );
}

