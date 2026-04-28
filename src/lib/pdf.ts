import { prisma } from './prisma';
import { saveFile } from './storage';
import { jsPDF } from 'jspdf';
import { emailQueue } from './queue';

export async function generatePDF(needId: string, analysisId: string): Promise<string> {
  const need = await prisma.need.findUnique({
    where: { id: needId },
    include: {
      analysis: true,
      files: true,
    },
  });

  if (!need || !need.analysis) {
    throw new Error('Need or analysis not found');
  }

  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  let yPos = margin;

  // Title
  doc.setFontSize(20);
  doc.text('Proposition sur mesure', margin, yPos);
  yPos += 15;

  // Need info
  doc.setFontSize(12);
  doc.text(`Client: ${need.name || need.email}`, margin, yPos);
  yPos += 7;
  doc.text(`Date: ${need.createdAt.toLocaleDateString('fr-FR')}`, margin, yPos);
  yPos += 10;

  // Summary
  doc.setFontSize(14);
  doc.text('Résumé', margin, yPos);
  yPos += 7;
  doc.setFontSize(10);
  const summaryLines = doc.splitTextToSize(need.analysis.summary, pageWidth - 2 * margin);
  doc.text(summaryLines, margin, yPos);
  yPos += summaryLines.length * 5 + 5;

  // Objectives
  if (yPos > 250) {
    doc.addPage();
    yPos = margin;
  }
  doc.setFontSize(14);
  doc.text('Objectifs', margin, yPos);
  yPos += 7;
  doc.setFontSize(10);
  const objectives = need.analysis.objectives as string[];
  objectives.forEach((obj) => {
    doc.text(`• ${obj}`, margin + 5, yPos);
    yPos += 5;
  });
  yPos += 5;

  // Proposal
  if (yPos > 250) {
    doc.addPage();
    yPos = margin;
  }
  doc.setFontSize(14);
  doc.text('Proposition détaillée', margin, yPos);
  yPos += 7;
  doc.setFontSize(10);
  const proposal = need.analysis.proposal as any;
  if (proposal.modules) {
    proposal.modules.forEach((module: any) => {
      doc.text(`${module.name} - ${module.description}`, margin + 5, yPos);
      yPos += 5;
    });
  }
  yPos += 5;

  // Budget & Time
  if (yPos > 250) {
    doc.addPage();
    yPos = margin;
  }
  doc.setFontSize(14);
  doc.text('Informations pratiques', margin, yPos);
  yPos += 7;
  doc.setFontSize(10);
  doc.text(`Complexité: ${need.analysis.complexity}`, margin, yPos);
  yPos += 5;
  doc.text(`Budget: ${need.analysis.budgetRange || 'À définir'}`, margin, yPos);
  yPos += 5;
  doc.text(`Délai estimé: ${need.analysis.estimatedTime || 'À définir'}`, margin, yPos);
  yPos += 10;

  // Risks
  if (yPos > 250) {
    doc.addPage();
    yPos = margin;
  }
  doc.setFontSize(14);
  doc.text('Risques identifiés', margin, yPos);
  yPos += 7;
  doc.setFontSize(10);
  const risks = need.analysis.risks as string[];
  risks.forEach((risk) => {
    doc.text(`• ${risk}`, margin + 5, yPos);
    yPos += 5;
  });

  // Save PDF
  const filename = `proposition-${needId}-${Date.now()}.pdf`;
  const pdfBuffer = Buffer.from(doc.output('arraybuffer'));
  const pdfPath = await saveFile(pdfBuffer, filename, 'pdfs');

  // Update analysis with PDF path
  await prisma.needAnalysis.update({
    where: { id: analysisId },
    data: { pdfPath },
  });

  // Notifier par email (prospect + admin si configuré)
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const adminEmail = process.env.ADMIN_EMAIL;
  const downloadUrl = pdfPath.startsWith('http') ? pdfPath : `${appUrl}${pdfPath}`;

  await emailQueue.add('email', {
    to: need.email,
    subject: 'Votre diagnostic PDF est prêt',
    body: `<p>Bonjour${need.name ? ' ' + need.name : ''},</p>
<p>Votre diagnostic est prêt.</p>
<p>ID: <strong>${needId}</strong></p>
<p>Téléchargement: ${downloadUrl}</p>
<p>Merci.</p>`,
    text: `Votre diagnostic est prêt. ID: ${needId}. Téléchargement: ${downloadUrl}`,
  });

  if (adminEmail) {
    await emailQueue.add('email', {
      to: adminEmail,
      subject: 'Diagnostic PDF généré',
      body: `<p>Le PDF pour la demande <strong>${needId}</strong> est prêt.</p><p>${downloadUrl}</p>`,
      text: `PDF prêt pour ${needId} - ${downloadUrl}`,
    });
  }

  return pdfPath;
}

