import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import AdminNavbar from '@/components/AdminNavbar';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  
  // Allow access to login page without auth
  // For other pages, require admin
  return (
    <div className="min-h-screen">
      {user && <AdminNavbar />}
      {children}
    </div>
  );
}

