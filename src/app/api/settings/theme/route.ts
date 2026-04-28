import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
  try {
    const user = await requireAdmin();
    const { theme } = await request.json();

    await prisma.appSettings.upsert({
      where: { key: 'defaultTheme' },
      update: {
        value: theme,
        updatedBy: user.userId,
      },
      create: {
        key: 'defaultTheme',
        value: theme,
        description: 'Thème par défaut de l\'application',
        updatedBy: user.userId,
      },
    });

    return NextResponse.json({ status: 'updated' });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: error.message === 'Unauthorized' || error.message === 'Forbidden' ? 403 : 500 }
    );
  }
}

