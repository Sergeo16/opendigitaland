import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import Dashboard from '@/components/admin/Dashboard';

export default async function AdminPage() {
  try {
    await requireAdmin();
  } catch {
    redirect('/ss91/login');
  }

  return <Dashboard />;
}

