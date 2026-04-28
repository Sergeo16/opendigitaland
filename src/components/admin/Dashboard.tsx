import { prisma } from '@/lib/prisma';
import { formatDateTime } from '@/lib/utils';
import { Users, FileText, TrendingUp, AlertCircle } from 'lucide-react';
import Link from 'next/link';
import { cookies, headers } from 'next/headers';
import { ensureLanguage, translate } from '@/i18n/translations';

export default async function Dashboard() {
  const cookieLang = cookies().get('language')?.value;
  const acceptLanguage = headers().get('accept-language');
  const language = ensureLanguage(cookieLang || acceptLanguage || 'fr');
  const t = (key: string, vars?: Record<string, string | number>) => translate(language, key, vars);
  const [needsCount, analyzedCount, pendingCount, usersCount] = await Promise.all([
    prisma.need.count(),
    prisma.need.count({ where: { status: 'ANALYZED' } }),
    prisma.need.count({ where: { status: 'PENDING' } }),
    prisma.user.count(),
  ]);

  const recentNeeds = await prisma.need.findMany({
    take: 5,
    orderBy: { createdAt: 'desc' },
    include: {
      analysis: true,
    },
  });

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold mb-8">{t('admin.dashboard.title')}</h1>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="stat bg-base-200 rounded-lg shadow">
          <div className="stat-figure text-primary">
            <FileText className="w-8 h-8" />
          </div>
          <div className="stat-title">{t('admin.dashboard.stats.total')}</div>
          <div className="stat-value text-primary">{needsCount}</div>
        </div>

        <div className="stat bg-base-200 rounded-lg shadow">
          <div className="stat-figure text-success">
            <TrendingUp className="w-8 h-8" />
          </div>
          <div className="stat-title">{t('admin.dashboard.stats.analyzed')}</div>
          <div className="stat-value text-success">{analyzedCount}</div>
        </div>

        <div className="stat bg-base-200 rounded-lg shadow">
          <div className="stat-figure text-warning">
            <AlertCircle className="w-8 h-8" />
          </div>
          <div className="stat-title">{t('admin.dashboard.stats.pending')}</div>
          <div className="stat-value text-warning">{pendingCount}</div>
        </div>

        <div className="stat bg-base-200 rounded-lg shadow">
          <div className="stat-figure text-info">
            <Users className="w-8 h-8" />
          </div>
          <div className="stat-title">{t('admin.dashboard.stats.users')}</div>
          <div className="stat-value text-info">{usersCount}</div>
        </div>
      </div>

      {/* Recent Needs */}
      <div className="card bg-base-100 shadow-xl">
        <div className="card-body">
          <h2 className="card-title mb-4">{t('admin.dashboard.recentTitle')}</h2>
          <div className="overflow-x-auto">
            <table className="table table-zebra">
              <thead>
                <tr>
                  <th>{t('admin.leads.columns.email')}</th>
                  <th>{t('admin.leads.columns.status')}</th>
                  <th>{t('admin.leads.columns.score')}</th>
                  <th>{t('admin.leads.columns.date')}</th>
                  <th>{t('admin.leads.columns.actions')}</th>
                </tr>
              </thead>
              <tbody>
                {recentNeeds.map((need) => (
                  <tr key={need.id}>
                    <td>{need.email}</td>
                    <td>
                      <div className="badge badge-sm">{need.status}</div>
                    </td>
                    <td>
                      {need.confidenceScore ? (
                        <div className="badge badge-sm">
                          {(need.confidenceScore * 100).toFixed(0)}%
                        </div>
                      ) : (
                        '-'
                      )}
                    </td>
                    <td>{formatDateTime(need.createdAt)}</td>
                    <td>
                      <Link href={`/ss91/leads/${need.id}`} className="btn btn-sm btn-primary">
                        {t('admin.dashboard.view')}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="card-actions justify-end mt-4">
            <Link href="/ss91/leads" className="btn btn-primary">
              {t('admin.dashboard.viewAll')}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

