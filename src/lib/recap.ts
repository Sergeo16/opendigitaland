// src/lib/recap.ts
// Fonction pour générer un récapitulatif PDF de la soumission de besoin

import { jsPDF } from 'jspdf';

export async function generateSubmissionRecapPDF(need: any, language: 'fr' | 'en' = 'fr'): Promise<Blob> {
  const t = {
    fr: {
      title: 'RÉCAPITULATIF DE SOUMISSION DE BESOIN',
      submittedOn: 'Soumis le',
      email: 'Email',
      name: 'Nom',
      phone: 'Téléphone',
      problem: 'Problème / Besoin',
      currentSituation: 'Situation actuelle',
      desiredSolution: 'Solution souhaitée',
      budget: 'Budget',
      deadline: 'Délai souhaité',
      files: 'Fichiers joints',
      summary: 'Résumé IA',
      status: 'Statut',
      statusPending: 'En attente',
      statusProcessing: 'En traitement',
      statusAnalyzed: 'Analysé',
      statusReviewRequired: 'Revue requise',
      statusCompleted: 'Terminé',
    },
    en: {
      title: 'NEED SUBMISSION RECAP',
      submittedOn: 'Submitted on',
      email: 'Email',
      name: 'Name',
      phone: 'Phone',
      problem: 'Problem / Need',
      currentSituation: 'Current situation',
      desiredSolution: 'Desired solution',
      budget: 'Budget',
      deadline: 'Desired timeline',
      files: 'Attached files',
      summary: 'AI Summary',
      status: 'Status',
      statusPending: 'Pending',
      statusProcessing: 'Processing',
      statusAnalyzed: 'Analyzed',
      statusReviewRequired: 'Review required',
      statusCompleted: 'Completed',
    },
  };

  const labels = t[language];
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  let yPos = margin;

  // Title
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text(labels.title, margin, yPos);
  yPos += 15;

  // Date et statut
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  const date = new Date(need.createdAt).toLocaleString(language === 'fr' ? 'fr-FR' : 'en-US');
  doc.text(`${labels.submittedOn}: ${date}`, margin, yPos);
  yPos += 6;
  doc.text(`${labels.status}: ${getStatusLabel(need.status, labels)}`, margin, yPos);
  yPos += 10;

  // Informations client
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Informations client', margin, yPos);
  yPos += 8;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`${labels.email}: ${need.email || '-'}`, margin, yPos);
  yPos += 6;
  if (need.name) {
    doc.text(`${labels.name}: ${need.name}`, margin, yPos);
    yPos += 6;
  }
  if (need.phone) {
    doc.text(`${labels.phone}: ${need.phone}`, margin, yPos);
    yPos += 6;
  }
  if (need.budget) {
    doc.text(`${labels.budget}: ${need.budget}`, margin, yPos);
    yPos += 6;
  }
  if (need.deadline) {
    doc.text(`${labels.deadline}: ${need.deadline}`, margin, yPos);
    yPos += 6;
  }
  yPos += 5;

  // Problème
  if (yPos > 250) {
    doc.addPage();
    yPos = margin;
  }
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text(labels.problem, margin, yPos);
  yPos += 8;
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  const problemLines = doc.splitTextToSize(need.problem || '-', pageWidth - 2 * margin);
  doc.text(problemLines, margin, yPos);
  yPos += problemLines.length * 5 + 5;

  // Situation actuelle
  if (need.currentSituation) {
    if (yPos > 250) {
      doc.addPage();
      yPos = margin;
    }
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text(labels.currentSituation, margin, yPos);
    yPos += 8;
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    const situationLines = doc.splitTextToSize(need.currentSituation, pageWidth - 2 * margin);
    doc.text(situationLines, margin, yPos);
    yPos += situationLines.length * 5 + 5;
  }

  // Solution souhaitée
  if (need.desiredSolution) {
    if (yPos > 250) {
      doc.addPage();
      yPos = margin;
    }
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text(labels.desiredSolution, margin, yPos);
    yPos += 8;
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    const solutionLines = doc.splitTextToSize(need.desiredSolution, pageWidth - 2 * margin);
    doc.text(solutionLines, margin, yPos);
    yPos += solutionLines.length * 5 + 5;
  }

  // Résumé IA si disponible
  if (need.analysis?.summary) {
    if (yPos > 250) {
      doc.addPage();
      yPos = margin;
    }
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text(labels.summary, margin, yPos);
    yPos += 8;
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    const summaryLines = doc.splitTextToSize(need.analysis.summary, pageWidth - 2 * margin);
    doc.text(summaryLines, margin, yPos);
    yPos += summaryLines.length * 5 + 5;
  }

  // Fichiers
  if (need.files && need.files.length > 0) {
    if (yPos > 250) {
      doc.addPage();
      yPos = margin;
    }
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text(labels.files, margin, yPos);
    yPos += 8;
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    need.files.forEach((file: any, index: number) => {
      if (yPos > 250) {
        doc.addPage();
        yPos = margin;
      }
      doc.text(`${index + 1}. ${file.originalName} (${file.mimeType}, ${formatFileSize(file.size)})`, margin, yPos);
      yPos += 6;
    });
  }

  // ID en bas de page
  if (yPos > 250) {
    doc.addPage();
    yPos = margin;
  }
  doc.setFontSize(8);
  doc.setFont('helvetica', 'italic');
  doc.text(`ID: ${need.id}`, margin, yPos);

  // Convertir en Blob
  const pdfBlob = doc.output('blob');
  return pdfBlob;
}

function getStatusLabel(status: string, labels: any): string {
  const statusMap: Record<string, string> = {
    PENDING: labels.statusPending,
    PROCESSING: labels.statusProcessing,
    ANALYZED: labels.statusAnalyzed,
    REVIEW_REQUIRED: labels.statusReviewRequired,
    COMPLETED: labels.statusCompleted,
  };
  return statusMap[status] || status;
}

function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}
