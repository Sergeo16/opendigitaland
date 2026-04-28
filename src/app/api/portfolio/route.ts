import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';

/**
 * GET - Liste les réalisations
 * Public: visible: true uniquement
 * Admin (?all=true): toutes, avec auth
 */
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const all = searchParams.get('all') === 'true';

    let items;
    if (all) {
      try {
        await requireAdmin();
        items = await prisma.portfolioItem.findMany({
          orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
        });
      } catch {
        items = await prisma.portfolioItem.findMany({
          where: { visible: true },
          orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
        });
      }
    } else {
      items = await prisma.portfolioItem.findMany({
        where: { visible: true },
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
      });
    }
    return NextResponse.json(items);
  } catch (error) {
    console.error('Error fetching portfolio:', error);
    return NextResponse.json([], { status: 200 });
  }
}

function toDbString(val: unknown): string {
  if (val == null) return '';
  if (typeof val === 'object') return JSON.stringify(val);
  return String(val);
}

function emptyToNull(val: unknown): string | null {
  if (val == null) return null;
  const s = toDbString(val).trim();
  if (s === '' || s === '{}') return null;
  if (/^\{\s*("[^"]*"\s*:\s*""\s*,?\s*)*\}$/.test(s)) return null;
  return s;
}

/**
 * POST - Créer une réalisation (admin)
 */
export async function POST(request: NextRequest) {
  try {
    await requireAdmin();
    const body = await request.json();
    const item = await prisma.portfolioItem.create({
      data: {
        title: toDbString(body.title),
        description: toDbString(body.description),
        imageUrl: body.imageUrl || null,
        category: emptyToNull(body.category),
        clientName: emptyToNull(body.clientName),
        technologies: emptyToNull(body.technologies),
        projectLink: body.projectLink || null,
        demoVideo: body.demoVideo || null,
        githubRepo: body.githubRepo || null,
        sortOrder: body.sortOrder ?? 0,
        visible: body.visible ?? true,
      },
    });
    return NextResponse.json(item);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: error.message === 'Unauthorized' || error.message === 'Forbidden' ? 403 : 500 }
    );
  }
}
