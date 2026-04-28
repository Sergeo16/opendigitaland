import { writeFile, mkdir, readFile, unlink } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';

const UPLOAD_DIR = join(process.cwd(), 'public', 'uploads');

function getStorageType(): 'local' | 's3' {
  const t = process.env.STORAGE_TYPE?.toLowerCase();
  return t === 's3' ? 's3' : 'local';
}

function isS3Configured(): boolean {
  const bucket = process.env.S3_BUCKET || process.env.AWS_S3_BUCKET;
  const hasCreds =
    (process.env.S3_ACCESS_KEY && process.env.S3_SECRET_KEY) ||
    (process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY);
  return !!(bucket && hasCreds);
}

// Ensure upload directory exists (local only)
async function ensureUploadDir() {
  if (!existsSync(UPLOAD_DIR)) {
    await mkdir(UPLOAD_DIR, { recursive: true });
  }
}

export interface StorageConfig {
  type: 'local' | 's3';
  endpoint?: string;
  accessKey?: string;
  secretKey?: string;
  bucket?: string;
  region?: string;
}

/** Upload vers S3 (ou compatible) et retourne l’URL publique. */
async function saveFileToS3(
  file: Buffer,
  filename: string,
  subfolder?: string,
  mimeType?: string
): Promise<string> {
  const { S3Client, PutObjectCommand } = await import('@aws-sdk/client-s3');
  const bucket = process.env.S3_BUCKET || process.env.AWS_S3_BUCKET!;
  const region = process.env.S3_REGION || process.env.AWS_REGION || 'us-east-1';
  const accessKeyId = process.env.S3_ACCESS_KEY || process.env.AWS_ACCESS_KEY_ID;
  const secretAccessKey = process.env.S3_SECRET_KEY || process.env.AWS_SECRET_ACCESS_KEY;
  const endpoint = process.env.S3_ENDPOINT;
  const publicBaseUrl = process.env.S3_PUBLIC_BASE_URL;

  const key = subfolder ? `${subfolder}/${filename}` : filename;

  const isR2OrCustom = endpoint && (endpoint.includes('r2.dev') || endpoint.includes('cloudflarestorage.com') || endpoint.includes('minio'));
  const client = new S3Client({
    region,
    ...(accessKeyId && secretAccessKey && {
      credentials: { accessKeyId, secretAccessKey },
    }),
    ...(endpoint && {
      endpoint,
      forcePathStyle: !!isR2OrCustom,
    }),
  });

  await client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: file,
      ContentType: mimeType || undefined,
    })
  );

  if (publicBaseUrl) {
    const base = publicBaseUrl.replace(/\/$/, '');
    return `${base}/${key}`;
  }
  return `https://${bucket}.s3.${region}.amazonaws.com/${key}`;
}

/** Sauvegarde un fichier : en local retourne un chemin relatif, en S3 retourne l’URL publique. */
export async function saveFile(
  file: Buffer,
  filename: string,
  subfolder?: string,
  mimeType?: string
): Promise<string> {
  if (getStorageType() === 's3' && isS3Configured()) {
    return saveFileToS3(file, filename, subfolder, mimeType);
  }

  await ensureUploadDir();
  const folder = subfolder ? join(UPLOAD_DIR, subfolder) : UPLOAD_DIR;
  if (!existsSync(folder)) {
    await mkdir(folder, { recursive: true });
  }
  const filepath = join(folder, filename);
  await writeFile(filepath, file);
  return `/uploads/${subfolder ? `${subfolder}/` : ''}${filename}`;
}

export async function getFile(filepath: string): Promise<Buffer | null> {
  try {
    // Si on stocke une URL (S3/R2 public), récupérer via HTTP(S)
    if (/^https?:\/\//i.test(filepath)) {
      const res = await fetch(filepath);
      if (!res.ok) return null;
      const ab = await res.arrayBuffer();
      return Buffer.from(ab);
    }

    const fullPath = join(process.cwd(), 'public', filepath);
    if (!existsSync(fullPath)) {
      return null;
    }
    return await readFile(fullPath);
  } catch {
    return null;
  }
}

export async function deleteFile(filepath: string): Promise<boolean> {
  try {
    // Suppression distante non supportée via URL publique (pas de clé/ACL ici)
    if (/^https?:\/\//i.test(filepath)) {
      return false;
    }

    const fullPath = join(process.cwd(), 'public', filepath);
    if (existsSync(fullPath)) {
      await unlink(fullPath);
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

export async function saveToS3(
  file: Buffer,
  filename: string,
  config: StorageConfig
): Promise<string> {
  if (config.type === 'local') {
    return saveFile(file, filename);
  }
  return saveFileToS3(file, filename, undefined, undefined);
}
