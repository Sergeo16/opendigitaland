import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import Navbar from '@/components/Navbar';
import NeedDetails from '@/components/NeedDetails';

export const dynamic = 'force-dynamic';

export default async function NeedPage({ params }: { params: { id: string } }) {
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

  return (
    <main className="min-h-screen">
      <Navbar />
      <div className="container mx-auto px-4 py-12">
        <NeedDetails need={need} />
      </div>
    </main>
  );
}

