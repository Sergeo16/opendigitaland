import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { requireAdmin } from '@/lib/auth';
import {
  buildPublicSettingsFromDb,
  SETTINGS_KEYS,
  DEFAULT_PUBLIC_SETTINGS,
  type PublicSettings,
} from '@/lib/publicSettings';

/**
 * GET - Récupère les paramètres publics (accessible sans auth)
 */
export async function GET() {
  try {
    const records = await prisma.appSettings.findMany({
      where: {
        key: {
          in: Object.values(SETTINGS_KEYS),
        },
      },
      select: { key: true, value: true },
    });

    const settings = buildPublicSettingsFromDb(records);
    return NextResponse.json(settings);
  } catch (error: any) {
    console.error('Error fetching public settings:', error);
    return NextResponse.json(DEFAULT_PUBLIC_SETTINGS);
  }
}

/**
 * POST - Met à jour les paramètres publics (admin uniquement)
 */
export async function POST(request: NextRequest) {
  try {
    const user = await requireAdmin();
    const body = (await request.json()) as Partial<PublicSettings>;

    const upsertOne = async (key: string, value: string) => {
      await prisma.appSettings.upsert({
        where: { key },
        update: { value, updatedBy: user.userId },
        create: { key, value, updatedBy: user.userId },
      });
    };

    // Visibilité
    if (body.visibility) {
      for (const [k, v] of Object.entries(body.visibility)) {
        const keyMap: Record<string, string> = {
          company: SETTINGS_KEYS.VISIBILITY_COMPANY,
          portfolio: SETTINGS_KEYS.VISIBILITY_PORTFOLIO,
          contact: SETTINGS_KEYS.VISIBILITY_CONTACT,
          features: SETTINGS_KEYS.VISIBILITY_FEATURES,
          howItWorks: SETTINGS_KEYS.VISIBILITY_HOW_IT_WORKS,
          diagnostic: SETTINGS_KEYS.VISIBILITY_DIAGNOSTIC,
        };
        const key = keyMap[k];
        if (key) await upsertOne(key, String(!!v));
      }
    }

    // Entreprise (champs i18n stockés en JSON)
    if (body.company) {
      const c = body.company;
      if (c.name !== undefined) await upsertOne(SETTINGS_KEYS.COMPANY_NAME, typeof c.name === 'object' ? JSON.stringify(c.name) : c.name);
      if (c.tagline !== undefined) await upsertOne(SETTINGS_KEYS.COMPANY_TAGLINE, typeof c.tagline === 'object' ? JSON.stringify(c.tagline) : c.tagline);
      if (c.description !== undefined) await upsertOne(SETTINGS_KEYS.COMPANY_DESCRIPTION, typeof c.description === 'object' ? JSON.stringify(c.description) : c.description);
      if (c.story !== undefined) await upsertOne(SETTINGS_KEYS.COMPANY_STORY, typeof c.story === 'object' ? JSON.stringify(c.story) : c.story);
      if (c.values !== undefined) await upsertOne(SETTINGS_KEYS.COMPANY_VALUES, JSON.stringify(c.values));
      if (c.image !== undefined) await upsertOne(SETTINGS_KEYS.COMPANY_IMAGE, c.image || '');
      if (c.slogan !== undefined) await upsertOne(SETTINGS_KEYS.COMPANY_SLOGAN, typeof c.slogan === 'object' ? JSON.stringify(c.slogan) : c.slogan);
    }

    // Contact
    if (body.contact) {
      const c = body.contact;
      if (c.email !== undefined) await upsertOne(SETTINGS_KEYS.CONTACT_EMAIL, c.email || '');
      if (c.phone !== undefined) await upsertOne(SETTINGS_KEYS.CONTACT_PHONE, c.phone || '');
      if (c.whatsapp !== undefined) await upsertOne(SETTINGS_KEYS.CONTACT_WHATSAPP, c.whatsapp || '');
      if (c.linkedin !== undefined) await upsertOne(SETTINGS_KEYS.CONTACT_LINKEDIN, c.linkedin || '');
      if (c.address !== undefined) await upsertOne(SETTINGS_KEYS.CONTACT_ADDRESS, c.address || '');
      if (c.emailVisible !== undefined) await upsertOne(SETTINGS_KEYS.CONTACT_EMAIL_VISIBLE, String(c.emailVisible));
      if (c.phoneVisible !== undefined) await upsertOne(SETTINGS_KEYS.CONTACT_PHONE_VISIBLE, String(c.phoneVisible));
      if (c.whatsappVisible !== undefined)
        await upsertOne(SETTINGS_KEYS.CONTACT_WHATSAPP_VISIBLE, String(c.whatsappVisible));
      if (c.linkedinVisible !== undefined)
        await upsertOne(SETTINGS_KEYS.CONTACT_LINKEDIN_VISIBLE, String(c.linkedinVisible));
      if (c.addressVisible !== undefined)
        await upsertOne(SETTINGS_KEYS.CONTACT_ADDRESS_VISIBLE, String(c.addressVisible));
    }

    return NextResponse.json({ status: 'ok' });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: error.message === 'Unauthorized' || error.message === 'Forbidden' ? 403 : 500 }
    );
  }
}
