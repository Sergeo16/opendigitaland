import { NextRequest, NextResponse } from 'next/server';
import { clearAuthCookies } from '@/lib/auth';

export async function POST(request: NextRequest) {
  await clearAuthCookies();
  return NextResponse.json({ status: 'logged out' });
}

