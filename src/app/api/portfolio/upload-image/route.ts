import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { saveFile } from '@/lib/storage';

const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/gif',
  'image/webp',
];

export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
    const formData = await request.formData();
    const file = formData.get('image') as File | null;
    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: 'Aucune image fournie' },
        { status: 400 }
      );
    }
    if (!ALLOWED_IMAGE_TYPES.includes(file.type) && !file.name.match(/\.(jpe?g|png|gif|webp)$/i)) {
      return NextResponse.json(
        { error: 'Type non autorisé. Utilisez JPEG, PNG, GIF ou WebP.' },
        { status: 400 }
      );
    }
    const buffer = Buffer.from(await file.arrayBuffer());
    const ext = file.name.match(/\.(jpe?g|png|gif|webp)$/i)?.[1]?.toLowerCase() || 'jpg';
    const normalizedExt = ext === 'jpeg' ? 'jpg' : ext;
    const filename = `${Date.now()}-cover.${normalizedExt}`;
    const path = await saveFile(buffer, filename, 'portfolio', file.type || undefined);
    return NextResponse.json({ path });
  } catch (error: unknown) {
    const err = error as { message?: string };
    if (err.message === 'Unauthorized' || err.message === 'Forbidden') {
      return NextResponse.json({ error: err.message }, { status: 403 });
    }
    console.error('[portfolio/upload-image]', error);
    return NextResponse.json(
      { error: err?.message || 'Erreur lors du téléversement' },
      { status: 500 }
    );
  }
}
