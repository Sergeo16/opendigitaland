import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const need = await prisma.need.findUnique({
      where: { id: params.id },
      select: {
        id: true,
        status: true,
        confidenceScore: true,
        updatedAt: true,
      },
    });

    if (!need) {
      return NextResponse.json({ error: 'Need not found' }, { status: 404 });
    }

    return NextResponse.json({
      id: need.id,
      status: need.status,
      confidenceScore: need.confidenceScore,
      updatedAt: need.updatedAt,
    });
  } catch (error) {
    console.error('Error fetching need status:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}



