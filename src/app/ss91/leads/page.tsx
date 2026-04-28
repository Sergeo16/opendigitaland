import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import LeadsList from '@/components/admin/LeadsList';

export default async function LeadsPage() {
  try {
    await requireAdmin();
  } catch {
    redirect('/ss91/login');
  }

  return <LeadsList />;
}

