'use client';

import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Download, RefreshCw, FileText, Mail, Phone, Calendar, FileDown, FolderDown, BadgeDollarSign } from 'lucide-react';
import { formatDateTime } from '@/lib/utils';
import { toast } from 'react-toastify';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/context/LanguageProvider';
import { generateSubmissionRecapPDF } from '@/lib/recap';
import { useTranslatedText } from '@/hooks/useTranslatedText';

interface LeadDetailsProps {
  need: any;
}

export default function LeadDetails({ need }: LeadDetailsProps) {
  const router = useRouter();
  const { t, language } = useLanguage();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isDownloadingAll, setIsDownloadingAll] = useState(false);

  // Texte brut du résumé (souvent en français)
  const rawSummary = useMemo(() => {
    if (need.analysis?.summary) return need.analysis.summary;
    if (need.desiredSolution) {
      const aiSummaryIndex = need.desiredSolution.indexOf('--- Résumé ---');
      if (aiSummaryIndex !== -1) {
        return need.desiredSolution.substring(aiSummaryIndex + '--- Résumé ---'.length).trim();
      }
    }
    return null;
  }, [need.analysis?.summary, need.desiredSolution]);

  const { displayText: summaryInUiLanguage, loading: summaryTranslating } = useTranslatedText(
    rawSummary,
    language,
    { enabled: language !== 'fr' && !!rawSummary }
  );

  const getSummary = () => {
    if (!rawSummary) return t('admin.leadDetails.summaryUnavailable');
    if (language === 'fr') return rawSummary;
    return summaryInUiLanguage;
  };

  const handleReanalyze = async () => {
    setIsAnalyzing(true);
    try {
      const response = await fetch(`/api/needs/${need.id}/analyze`, {
        method: 'POST',
      });

      if (!response.ok) {
        throw new Error(t('admin.leadDetails.reanalyzeError'));
      }

      toast.success(t('admin.leadDetails.reanalyzeSuccess'));
      router.refresh();
    } catch (error) {
      toast.error(t('admin.leadDetails.genericError'));
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleDownloadFile = async (file: any) => {
    if (!file.id) return;
    
    try {
      // Utiliser la route API pour télécharger le fichier de manière sécurisée
      const response = await fetch(`/api/files/${file.id}`);
      
      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Non autorisé. Veuillez vous reconnecter.');
        }
        throw new Error('Erreur lors du téléchargement');
      }
      
      const blob = await response.blob();
      
      // Utiliser le nom original ou le nom du fichier avec la bonne extension
      const fileName = file.originalName || file.filename || `file-${file.id}`;
      
      // Créer un lien de téléchargement
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      toast.success(t('admin.leadDetails.downloadSuccess') || 'Fichier téléchargé avec succès');
    } catch (error: any) {
      console.error('Erreur lors du téléchargement du fichier:', error);
      toast.error(error.message || t('admin.leadDetails.downloadError') || 'Erreur lors du téléchargement');
    }
  };

  const handleDownloadAll = async () => {
    if (!need.files || need.files.length === 0) return;
    setIsDownloadingAll(true);
    try {
      // Télécharger chaque fichier avec un petit délai pour éviter de bloquer le navigateur
      for (let i = 0; i < need.files.length; i++) {
        const file = need.files[i];
        if (file.id) {
          await handleDownloadFile(file);
          // Petit délai entre chaque téléchargement
          if (i < need.files.length - 1) {
            await new Promise(resolve => setTimeout(resolve, 300));
          }
        }
      }
      toast.success(t('admin.leadDetails.downloadAllStart') || 'Tous les fichiers ont été téléchargés');
    } catch (error) {
      toast.error(t('admin.leadDetails.downloadAllError') || 'Erreur lors du téléchargement');
      console.error(error);
    } finally {
      setIsDownloadingAll(false);
    }
  };

  const handleDownloadRecap = async () => {
    try {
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
      toast.error(t('admin.leadDetails.downloadRecapError') || 'Erreur lors de la génération du PDF');
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-4xl font-bold">{t('admin.leadDetails.title')}</h1>
        <button
          onClick={handleDownloadRecap}
          className="btn btn-primary"
          title={t('admin.leadDetails.downloadRecap')}
        >
          <Download className="w-4 h-4 mr-2" />
          {t('admin.leadDetails.downloadRecap')}
        </button>
        <div className="flex gap-2">
          <button
            onClick={handleReanalyze}
            className="btn btn-secondary"
            disabled={isAnalyzing}
          >
            <RefreshCw className={`w-5 h-5 mr-2 ${isAnalyzing ? 'animate-spin' : ''}`} />
            {t('admin.leadDetails.reanalyze')}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Need Info */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card bg-base-100 shadow-xl"
        >
          <div className="card-body">
            <h2 className="card-title mb-4">{t('admin.leadDetails.info')}</h2>
            <div className="space-y-4">
              <div>
                <span className="font-semibold">ID:</span>
                <p className="font-mono text-xs">{need.id}</p>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-5 h-5 text-primary" />
                <span>{need.email}</span>
              </div>
              {need.name && (
                <div>
                  <span className="font-semibold">{t('needForm.review.name')}:</span> {need.name}
                </div>
              )}
              {need.phone && (
                <div className="flex items-center gap-2">
                  <Phone className="w-5 h-5 text-primary" />
                  <span>{need.phone}</span>
                </div>
              )}
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-primary" />
                <span>{formatDateTime(need.createdAt)}</span>
              </div>
              <div>
                <span className="font-semibold">{t('admin.leadDetails.status')}</span>
                <div className="badge badge-lg ml-2">{need.status}</div>
              </div>
              {need.confidenceScore && (
                <div>
                  <span className="font-semibold">{t('admin.leadDetails.score')}</span>
                  <div className="badge badge-lg ml-2">
                    {(need.confidenceScore * 100).toFixed(0)}%
                  </div>
                </div>
              )}
              <div>
                <span className="font-semibold">IP:</span> {need.ipAddress || '-'}
              </div>
              <div>
                <span className="font-semibold">User-Agent:</span> {need.userAgent || '-'}
              </div>
              {need.budget && (
                <div className="flex items-center gap-2">
                  <BadgeDollarSign className="w-5 h-5 text-primary" />
                  <span className="font-semibold">{t('needDetails.budget')}:</span>
                  <span>{need.budget}</span>
                </div>
              )}
              {need.deadline && (
                <div className="flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-primary" />
                  <span className="font-semibold">{t('needDetails.deadline')}:</span>
                  <span>{need.deadline}</span>
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {/* Problem */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card bg-base-100 shadow-xl"
        >
          <div className="card-body">
            <h2 className="card-title mb-4">{t('admin.leadDetails.rawProblem')}</h2>
            <p className="whitespace-pre-wrap">{need.problem}</p>
            {need.currentSituation && (
              <div className="mt-4">
                <h3 className="font-semibold mb-2">{t('admin.leadDetails.situation')}</h3>
                <p className="whitespace-pre-wrap">{need.currentSituation}</p>
              </div>
            )}
            {need.desiredSolution && (
              <div className="mt-4">
                <h3 className="font-semibold mb-2">{t('admin.leadDetails.desired')}</h3>
                <p className="whitespace-pre-wrap">
                  {need.desiredSolution.includes('--- Résumé ---')
                    ? need.desiredSolution.split('--- Résumé ---')[0].trim()
                    : need.desiredSolution}
                </p>
              </div>
            )}
          </div>
        </motion.div>

        {/* Analysis */}
        {(need.analysis || (need.desiredSolution && need.desiredSolution.includes('--- Résumé ---'))) ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="card bg-base-100 shadow-xl lg:col-span-2"
          >
            <div className="card-body">
              <h2 className="card-title mb-4">{t('admin.leadDetails.analysis')}</h2>
              <div className="space-y-6">
                {/* Afficher le résumé uniquement s'il existe (évite la duplication) */}
                {getSummary() !== t('admin.leadDetails.summaryUnavailable') && (
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-semibold text-lg">{t('admin.leadDetails.summary')}</h3>
                      {need.analysis?.aiModel && (
                        <div className="badge badge-outline badge-sm">
                          <span className="font-mono text-xs">{need.analysis.aiModel}</span>
                        </div>
                      )}
                    </div>
                    <p className="whitespace-pre-wrap text-base leading-relaxed">
                      {getSummary()}
                      {summaryTranslating && (
                        <span className="inline-block ml-2 text-xs text-base-content/50 animate-pulse">…</span>
                      )}
                    </p>
                  </div>
                )}
                {need.analysis && need.analysis.objectives && (need.analysis.objectives as string[]).length > 0 && (
                  <div>
                    <h3 className="font-semibold text-lg mb-2">{t('admin.leadDetails.objectives')}</h3>
                    <ul className="list-disc list-inside">
                      {(need.analysis.objectives as string[]).map((obj, i) => (
                        <li key={i}>{obj}</li>
                      ))}
                    </ul>
                  </div>
                )}
                {need.analysis && (need.analysis.proposal as any)?.modules && ((need.analysis.proposal as any).modules || []).length > 0 && (
                  <div>
                    <h3 className="font-semibold text-lg mb-2">{t('admin.leadDetails.proposal')}</h3>
                    <div className="space-y-2">
                      {((need.analysis.proposal as any).modules || []).map((module: any, i: number) => (
                        <div key={i} className="card bg-base-200">
                          <div className="card-body p-4">
                            <h4 className="font-bold">{module.name}</h4>
                            <p className="text-sm">{module.description}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        ) : null}

        {/* Files */}
        {need.files && need.files.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="card bg-base-100 shadow-xl lg:col-span-2"
          >
            <div className="card-body">
              <div className="flex items-center justify-between mb-2">
                <h2 className="card-title">{t('admin.leadDetails.files')}</h2>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={handleDownloadAll}
                  disabled={isDownloadingAll}
                >
                  <FolderDown className="w-4 h-4 mr-2" />
                  {t('admin.leadDetails.downloadAll')}
                </button>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {need.files.map((file: any) => (
                  <div key={file.id} className="card bg-base-200">
                    <div className="card-body p-4">
                      <FileText className="w-8 h-8 mx-auto mb-2" />
                      <p className="text-xs truncate">{file.originalName}</p>
                      <p className="text-xs text-base-content/50">{file.mimeType}</p>
                      {file.storagePath && (
                        <button
                          onClick={() => handleDownloadFile(file)}
                          className="btn btn-ghost btn-sm mt-2"
                        >
                          <FileDown className="w-4 h-4 mr-2" />
                          {t('admin.leadDetails.download')}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}

