import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import UsersList from '@/components/admin/UsersList';

export default async function UsersPage() {
  try {
    await requireAdmin();
  } catch {
    redirect('/ss91/login');
  }

  return <UsersList />;
}

