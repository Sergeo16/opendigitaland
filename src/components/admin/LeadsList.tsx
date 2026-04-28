import { prisma } from '@/lib/prisma';
import { formatDateTime } from '@/lib/utils';
import Link from 'next/link';
import { cookies, headers } from 'next/headers';
import { ensureLanguage, translate } from '@/i18n/translations';

export default async function LeadsList() {
  const cookieLang = cookies().get('language')?.value;
  const acceptLanguage = headers().get('accept-language');
  const language = ensureLanguage(cookieLang || acceptLanguage || 'fr');
  const t = (key: string, vars?: Record<string, string | number>) => translate(language, key, vars);
  const needs = await prisma.need.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      analysis: true,
    },
  });

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold mb-8">{t('admin.leads.title')}</h1>

      <div className="card bg-base-100 shadow-xl">
        <div className="card-body">
          <div className="overflow-x-auto">
            <table className="table table-zebra">
              <thead>
                <tr>
                  <th>{t('admin.leads.columns.id')}</th>
                  <th>{t('admin.leads.columns.email')}</th>
                  <th>{t('admin.leads.columns.name')}</th>
                  <th>{t('admin.leads.columns.status')}</th>
                  <th>{t('admin.leads.columns.score')}</th>
                  <th>{t('admin.leads.columns.date')}</th>
                  <th>{t('admin.leads.columns.actions')}</th>
                </tr>
              </thead>
              <tbody>
                {needs.map((need) => (
                  <tr key={need.id}>
                    <td className="font-mono text-xs">{need.id.substring(0, 8)}...</td>
                    <td>{need.email}</td>
                    <td>{need.name || '-'}</td>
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
                        {t('admin.leads.view')}
                      </Link>
                    </td>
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

