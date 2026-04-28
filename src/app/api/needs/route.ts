import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { saveFile } from '@/lib/storage';
import { getClientIP, getUserAgent } from '@/lib/utils';
import { ocrQueue, transcriptionQueue, analysisQueue, emailQueue } from '@/lib/queue';
import { ensureLanguage } from '@/i18n/translations';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    
    const email = (formData.get('email') as string)?.trim() || null;
    const name = (formData.get('name') as string)?.trim() || null;
    const phone = (formData.get('phone') as string)?.trim() || null;
    const problem = (formData.get('problem') as string)?.trim() || null;
    const currentSituation = (formData.get('currentSituation') as string)?.trim() || null;
    const desiredSolution = (formData.get('desiredSolution') as string)?.trim() || null;
    const aiSummary = (formData.get('aiSummary') as string)?.trim() || null;
    const budget = (formData.get('budget') as string)?.trim() || null;
    const deadline = (formData.get('deadline') as string)?.trim() || null;
    const languageInput = (formData.get('language') as string)?.trim() || null;
    const files = formData.getAll('files') as File[];
    const acceptLanguage = request.headers.get('accept-language');
    const language = ensureLanguage(languageInput || acceptLanguage || 'fr');

    // Vérifier qu'on a au moins un champ rempli
    if (!email && !name && !phone && !problem && !currentSituation && !desiredSolution && files.length === 0) {
      return NextResponse.json(
        { error: 'Veuillez remplir au moins un champ ou ajouter un fichier' },
        { status: 400 }
      );
    }

    // Combine desiredSolution et aiSummary si les deux sont présents
    let finalDesiredSolution = desiredSolution || null;
    if (aiSummary) {
      if (finalDesiredSolution) {
        // Si les deux sont présents, on les combine avec un séparateur
        finalDesiredSolution = `${finalDesiredSolution}\n\n--- Résumé ---\n${aiSummary}`;
      } else {
        // Si seul aiSummary est présent, on l'utilise directement
        finalDesiredSolution = aiSummary;
      }
    }

    // Create need (tous les champs sont optionnels)
    const need = await prisma.need.create({
      data: {
        email: email || 'anonyme@example.com', // Email requis par le schéma, mais on peut mettre une valeur par défaut
        name,
        phone,
        problem: problem || 'Besoin non spécifié',
        currentSituation,
        desiredSolution: finalDesiredSolution,
        budget,
        deadline,
        ipAddress: getClientIP(request),
        userAgent: getUserAgent(request),
        status: 'PENDING',
        language,
      },
    });

    // Save files
    for (const file of files) {
      const buffer = Buffer.from(await file.arrayBuffer());
      
      // Normaliser les extensions pour faciliter l'ouverture par l'admin
      let normalizedFilename = file.name;
      let normalizedMimeType = file.type;
      
      if (file.type.startsWith('image/')) {
        // Toujours utiliser .jpg pour les images
        const baseName = file.name.replace(/\.[^/.]+$/, '');
        normalizedFilename = `${baseName}.jpg`;
        normalizedMimeType = 'image/jpeg';
      } else if (file.type.startsWith('audio/')) {
        // Toujours utiliser .mp3 pour les audios
        const baseName = file.name.replace(/\.[^/.]+$/, '');
        normalizedFilename = `${baseName}.mp3`;
        normalizedMimeType = 'audio/mpeg';
      } else if (file.type.startsWith('video/')) {
        // Toujours utiliser .mp4 pour les vidéos
        const baseName = file.name.replace(/\.[^/.]+$/, '');
        normalizedFilename = `${baseName}.mp4`;
        normalizedMimeType = 'video/mp4';
      }
      
      const filename = `${Date.now()}-${normalizedFilename}`;
      const storagePath = await saveFile(buffer, filename, 'needs');

      let fileType: 'TEXT' | 'AUDIO' | 'VIDEO' | 'IMAGE' | 'HANDWRITING' | 'SKETCH' | 'PDF' = 'TEXT';
      if (file.type.startsWith('image/')) fileType = 'IMAGE';
      else if (file.type.startsWith('audio/')) fileType = 'AUDIO';
      else if (file.type.startsWith('video/')) fileType = 'VIDEO';
      else if (file.type === 'application/pdf') fileType = 'PDF';

      const needFile = await prisma.needFile.create({
        data: {
          needId: need.id,
          filename: filename,
          originalName: file.name, // Garder le nom original pour référence
          mimeType: normalizedMimeType, // Utiliser le MIME type normalisé
          size: file.size,
          storagePath,
          fileType,
        },
      });

      // Queue processing
      if (fileType === 'IMAGE' || fileType === 'PDF') {
        await ocrQueue.add('ocr', {
          fileId: needFile.id,
          filePath: storagePath,
          mimeType: file.type,
        });
      } else if (fileType === 'AUDIO' || fileType === 'VIDEO') {
        await transcriptionQueue.add('transcription', {
          fileId: needFile.id,
          filePath: storagePath,
          language,
        });
      }
    }

    // Queue analysis
    await analysisQueue.add('analysis', {
      needId: need.id,
    });

    // Notify prospect (and admin) by email if configuré
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const adminEmail = process.env.ADMIN_EMAIL;

    await emailQueue.add('email', {
      to: email,
      subject: 'Votre demande a bien été reçue',
      body: `<p>Bonjour${name ? ' ' + name : ''},</p>
<p>Nous avons bien reçu votre demande. Votre identifiant : <strong>${need.id}</strong>.</p>
<p>Vous serez notifié lorsque notre équipe aura analysé votre besoin et préparé votre proposition personnalisée.</p>
<p>Suivi admin : ${appUrl}/ss91</p>
<p>Merci,</p>`,
      text: `Votre demande est reçue. ID: ${need.id}. Suivi: ${appUrl}/ss91`,
    });

    if (adminEmail) {
      await emailQueue.add('email', {
        to: adminEmail,
        subject: 'Nouvelle demande reçue',
        body: `<p>Une nouvelle demande a été créée.</p><p>ID: <strong>${need.id}</strong><br/>Email: ${email}</p>`,
        text: `Nouvelle demande ID ${need.id} email ${email}`,
      });
    }

    return NextResponse.json({ id: need.id, status: 'created' });
  } catch (error: any) {
    console.error('Error creating need:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const needs = await prisma.need.findMany({
      take: 100,
      orderBy: { createdAt: 'desc' },
      include: {
        analysis: true,
      },
    });

    return NextResponse.json(needs);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}

