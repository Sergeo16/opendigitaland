import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    const storageType = (process.env.STORAGE_TYPE || 'local').toLowerCase();
    const bucket = process.env.S3_BUCKET || process.env.AWS_S3_BUCKET;
    const hasAccessKey = !!(process.env.S3_ACCESS_KEY || process.env.AWS_ACCESS_KEY_ID);
    const hasSecretKey = !!(process.env.S3_SECRET_KEY || process.env.AWS_SECRET_ACCESS_KEY);
    const hasEndpoint = !!(process.env.S3_ENDPOINT);
    const hasPublicBaseUrl = !!(process.env.S3_PUBLIC_BASE_URL?.trim());
    const isS3Ready =
      storageType === 's3' &&
      bucket &&
      hasAccessKey &&
      hasSecretKey &&
      hasEndpoint &&
      hasPublicBaseUrl;
    const storage = {
      type: storageType === 's3' ? 's3' : 'local',
      s3Ready: isS3Ready,
      s3Issues: [
        storageType !== 's3' && 'STORAGE_TYPE doit être "s3"',
        !bucket && 'S3_BUCKET manquant',
        !hasAccessKey && 'S3_ACCESS_KEY manquant',
        !hasSecretKey && 'S3_SECRET_KEY manquant',
        !hasEndpoint && 'S3_ENDPOINT manquant',
        !hasPublicBaseUrl && 'S3_PUBLIC_BASE_URL manquant',
      ].filter(Boolean) as string[],
    };
    return NextResponse.json({ status: 'ok', database: 'connected', storage });
  } catch (error) {
    return NextResponse.json(
      { status: 'error', database: 'disconnected' },
      { status: 503 }
    );
  }
}

