import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';

function toDbString(val: unknown): string {
  if (val == null) return '';
  if (typeof val === 'object') return JSON.stringify(val);
  return String(val);
}

/** Retourne null si la valeur à stocker est vide (évite d'afficher d'anciennes infos). */
function emptyToNull(val: unknown, asString: string): string | null {
  if (val == null) return null;
  const s = asString.trim();
  if (s === '' || s === '{}') return null;
  if (/^\{\s*("[^"]*"\s*:\s*""\s*,?\s*)*\}$/.test(s)) return null;
  return asString;
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const item = await prisma.portfolioItem.findUnique({
      where: { id },
    });
    if (!item) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(item);
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await params;
    const body = await request.json();
    const item = await prisma.portfolioItem.update({
      where: { id },
      data: {
        ...(body.title !== undefined && { title: toDbString(body.title) }),
        ...(body.description !== undefined && { description: toDbString(body.description) }),
        ...(body.imageUrl !== undefined && { imageUrl: body.imageUrl }),
        ...(body.category !== undefined && { category: emptyToNull(body.category, toDbString(body.category)) }),
        ...(body.clientName !== undefined && { clientName: emptyToNull(body.clientName, toDbString(body.clientName)) }),
        ...(body.technologies !== undefined && { technologies: emptyToNull(body.technologies, toDbString(body.technologies)) }),
        ...(body.projectLink !== undefined && { projectLink: body.projectLink }),
        ...(body.demoVideo !== undefined && { demoVideo: body.demoVideo }),
        ...(body.githubRepo !== undefined && { githubRepo: body.githubRepo }),
        ...(body.sortOrder !== undefined && { sortOrder: body.sortOrder }),
        ...(body.visible !== undefined && { visible: body.visible }),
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

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await params;
    await prisma.portfolioItem.delete({ where: { id } });
    return NextResponse.json({ status: 'deleted' });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: error.message === 'Unauthorized' || error.message === 'Forbidden' ? 403 : 500 }
    );
  }
}
