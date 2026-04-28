import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getFile } from '@/lib/storage';
import { requireAdmin } from '@/lib/auth';
import { join } from 'path';
import { existsSync } from 'fs';
import { readFile } from 'fs/promises';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Vérifier que l'utilisateur est admin
    await requireAdmin();

    // Récupérer le fichier depuis la base de données
    const file = await prisma.needFile.findUnique({
      where: { id: params.id },
    });

    if (!file) {
      return NextResponse.json(
        { error: 'File not found' },
        { status: 404 }
      );
    }

    console.log('Downloading file:', {
      id: file.id,
      storagePath: file.storagePath,
      filename: file.filename,
      originalName: file.originalName,
    });

    // Récupérer le fichier depuis le stockage
    // Essayer plusieurs chemins possibles
    let fileBuffer: Buffer | null = null;
    
    // Essayer avec le storagePath tel quel
    fileBuffer = await getFile(file.storagePath);
    
    // Si pas trouvé, essayer différentes variantes
    if (!fileBuffer) {
      const pathsToTry = [
        file.storagePath,
        file.storagePath.startsWith('/') ? file.storagePath : `/${file.storagePath}`,
        file.storagePath.startsWith('/uploads/') ? file.storagePath : `/uploads/${file.storagePath}`,
        `/uploads/needs/${file.filename}`,
        `uploads/needs/${file.filename}`,
      ];
      
      for (const path of pathsToTry) {
        fileBuffer = await getFile(path);
        if (fileBuffer) {
          console.log('File found at path:', path);
          break;
        }
      }
    }
    
    // Dernière tentative : lire directement depuis le système de fichiers
    if (!fileBuffer) {
      const directPaths = [
        join(process.cwd(), 'public', file.storagePath),
        join(process.cwd(), 'public', 'uploads', 'needs', file.filename),
        join(process.cwd(), file.storagePath),
      ];
      
      for (const directPath of directPaths) {
        if (existsSync(directPath)) {
          try {
            fileBuffer = await readFile(directPath);
            console.log('File found at direct path:', directPath);
            break;
          } catch (error) {
            console.error('Error reading file from direct path:', directPath, error);
          }
        }
      }
    }

    if (!fileBuffer) {
      console.error('File not found on disk. Tried storagePath:', file.storagePath);
      return NextResponse.json(
        { 
          error: 'File not found on disk', 
          storagePath: file.storagePath,
          filename: file.filename,
        },
        { status: 404 }
      );
    }

    // Encoder le nom de fichier pour gérer les caractères spéciaux
    const fileName = file.originalName || file.filename;
    const encodedFileName = encodeURIComponent(fileName);
    
    // Convertir le Buffer en Uint8Array pour NextResponse
    const uint8Array = new Uint8Array(fileBuffer);
    
    // Retourner le fichier avec les bons headers
    return new NextResponse(uint8Array, {
      headers: {
        'Content-Type': file.mimeType,
        'Content-Disposition': `attachment; filename="${fileName}"; filename*=UTF-8''${encodedFileName}`,
        'Content-Length': fileBuffer.length.toString(),
        'Cache-Control': 'no-cache',
      },
    });
  } catch (error: any) {
    console.error('Error downloading file:', error);
    
    if (error.message === 'Forbidden' || error.message === 'Unauthorized') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
