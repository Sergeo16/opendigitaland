import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import LeadDetails from '@/components/admin/LeadDetails';

export const dynamic = 'force-dynamic';

export default async function LeadDetailPage({ params }: { params: { id: string } }) {
  try {
    await requireAdmin();
  } catch {
    redirect('/ss91/login');
  }

  const need = await prisma.need.findUnique({
    where: { id: params.id },
    include: {
      analysis: true,
      files: true,
    },
  });

  if (!need) {
    notFound();
  }

  return <LeadDetails need={need} />;
}

