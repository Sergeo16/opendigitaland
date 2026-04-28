import { prisma } from '@/lib/prisma';
import { formatDateTime } from '@/lib/utils';
import { cookies, headers } from 'next/headers';
import { ensureLanguage, translate } from '@/i18n/translations';

export default async function UsersList() {
  const cookieLang = cookies().get('language')?.value;
  const acceptLanguage = headers().get('accept-language');
  const language = ensureLanguage(cookieLang || acceptLanguage || 'fr');
  const t = (key: string) => translate(language, key);
  const users = await prisma.user.findMany({
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold mb-8">{t('admin.users.title')}</h1>

      <div className="card bg-base-100 shadow-xl">
        <div className="card-body">
          <div className="overflow-x-auto">
            <table className="table table-zebra">
              <thead>
                <tr>
                  <th>{t('admin.users.columns.email')}</th>
                  <th>{t('admin.users.columns.role')}</th>
                  <th>{t('admin.users.columns.theme')}</th>
                  <th>{t('admin.users.columns.createdAt')}</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td>{user.email}</td>
                    <td>
                      <div className="badge badge-sm">{user.role}</div>
                    </td>
                    <td>{user.theme || '-'}</td>
                    <td>{formatDateTime(user.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

