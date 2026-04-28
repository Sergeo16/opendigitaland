import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import SettingsPage from '@/components/admin/SettingsPage';

export const dynamic = 'force-dynamic';

export default async function AdminSettingsPage() {
  try {
    await requireAdmin();
  } catch {
    redirect('/ss91/login');
  }

  const defaultTheme = await prisma.appSettings.findUnique({
    where: { key: 'defaultTheme' },
  });

  return <SettingsPage defaultTheme={defaultTheme?.value || 'dark'} />;
}

