import { prisma } from '@/lib/prisma';
import {
  buildPublicSettingsFromDb,
  SETTINGS_KEYS,
} from '@/lib/publicSettings';
import type { PublicSettings } from '@/lib/publicSettings';

export async function getPublicSettings(): Promise<PublicSettings> {
  const records = await prisma.appSettings.findMany({
    where: {
      key: { in: Object.values(SETTINGS_KEYS) },
    },
    select: { key: true, value: true },
  });
  return buildPublicSettingsFromDb(records);
}

export async function getVisiblePortfolio() {
  return prisma.portfolioItem.findMany({
    where: { visible: true },
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
  });
}
