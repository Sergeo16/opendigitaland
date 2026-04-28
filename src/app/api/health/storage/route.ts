import { NextResponse } from 'next/server';

/**
 * GET /api/health/storage
 * Diagnostic du stockage (sans exposer les secrets).
 * Utile pour vérifier que R2/S3 est bien configuré en production.
 */
export async function GET() {
  const storageType = (process.env.STORAGE_TYPE || 'local').toLowerCase();
  const bucket = process.env.S3_BUCKET || process.env.AWS_S3_BUCKET;
  const hasAccessKey = !!(process.env.S3_ACCESS_KEY || process.env.AWS_ACCESS_KEY_ID);
  const hasSecretKey = !!(process.env.S3_SECRET_KEY || process.env.AWS_SECRET_ACCESS_KEY);
  const hasEndpoint = !!(process.env.S3_ENDPOINT);
  const hasPublicBaseUrl = !!(process.env.S3_PUBLIC_BASE_URL?.trim());
  const publicBaseUrlPrefix = process.env.S3_PUBLIC_BASE_URL
    ? `${process.env.S3_PUBLIC_BASE_URL.substring(0, 30)}...`
    : null;

  const isS3Intended = storageType === 's3';
  const isS3Configured = !!(bucket && hasAccessKey && hasSecretKey);
  const isFullyConfigured = isS3Configured && hasEndpoint && hasPublicBaseUrl;

  return NextResponse.json({
    storageType: isS3Intended ? 's3' : 'local',
    s3: {
      intended: isS3Intended,
      configured: isS3Configured,
      bucket: bucket || '(non défini)',
      hasEndpoint,
      hasPublicBaseUrl,
      publicBaseUrlPrefix,
      ready: isS3Intended && isFullyConfigured,
      issues: [
        !isS3Intended && 'STORAGE_TYPE doit être "s3" pour R2',
        isS3Intended && !bucket && 'S3_BUCKET manquant',
        isS3Intended && !hasAccessKey && 'S3_ACCESS_KEY manquant',
        isS3Intended && !hasSecretKey && 'S3_SECRET_KEY manquant',
        isS3Intended && !hasEndpoint && 'S3_ENDPOINT manquant',
        isS3Intended && !hasPublicBaseUrl && 'S3_PUBLIC_BASE_URL manquant (obligatoire pour R2)',
      ].filter(Boolean),
    },
  });
}
