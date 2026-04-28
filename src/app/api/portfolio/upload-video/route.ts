import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { saveFile } from '@/lib/storage';

const ALLOWED_VIDEO_TYPES = [
  'video/mp4',
  'video/webm',
  'video/ogg',
  'video/quicktime',
];

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
    const formData = await request.formData();
    const file = formData.get('video') as File | null;
    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: 'Aucun fichier vidéo fourni' },
        { status: 400 }
      );
    }
    if (!ALLOWED_VIDEO_TYPES.includes(file.type) && !file.name.match(/\.(mp4|webm|ogg|mov)$/i)) {
      return NextResponse.json(
        { error: 'Type de fichier non autorisé. Utilisez MP4, WebM, OGG ou MOV.' },
        { status: 400 }
      );
    }
    const buffer = Buffer.from(await file.arrayBuffer());
    const ext = file.name.match(/\.(mp4|webm|ogg|mov)$/i)?.[1]?.toLowerCase() || 'mp4';
    const filename = `${Date.now()}-demo.${ext}`;
    const path = await saveFile(buffer, filename, 'portfolio', file.type || undefined);
    return NextResponse.json({ path });
  } catch (error: any) {
    if (error.message === 'Unauthorized' || error.message === 'Forbidden') {
      return NextResponse.json({ error: error.message }, { status: 403 });
    }
    console.error('[portfolio/upload-video]', error);
    return NextResponse.json(
      { error: error.message || 'Erreur lors du téléversement' },
      { status: 500 }
    );
  }
}
