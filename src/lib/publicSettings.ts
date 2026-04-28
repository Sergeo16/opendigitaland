/**
 * Clés et valeurs par défaut pour la configuration publique (entreprise, contact, visibilité).
 * Support multilingue pour le contenu entreprise et portfolio.
 */

import type { Language } from '@/i18n/translations';
import { supportedLanguages } from '@/i18n/translations';

export type I18nString = Partial<Record<Language, string>>;
export type I18nStringArray = Partial<Record<Language, string[]>>;

export const SETTINGS_KEYS = {
  // Visibilité des sections (boolean as string "true"/"false")
  VISIBILITY_COMPANY: 'visibility_company',
  VISIBILITY_PORTFOLIO: 'visibility_portfolio',
  VISIBILITY_CONTACT: 'visibility_contact',
  VISIBILITY_FEATURES: 'visibility_features',
  VISIBILITY_HOW_IT_WORKS: 'visibility_howItWorks',
  VISIBILITY_DIAGNOSTIC: 'visibility_diagnostic',

  // Entreprise (stockées en JSON multilingue)
  COMPANY_NAME: 'company_name',
  COMPANY_TAGLINE: 'company_tagline',
  COMPANY_DESCRIPTION: 'company_description',
  COMPANY_STORY: 'company_story',
  COMPANY_VALUES: 'company_values',
  COMPANY_IMAGE: 'company_image',
  COMPANY_SLOGAN: 'company_slogan',

  // Contact - données
  CONTACT_EMAIL: 'contact_email',
  CONTACT_PHONE: 'contact_phone',
  CONTACT_WHATSAPP: 'contact_whatsapp',
  CONTACT_LINKEDIN: 'contact_linkedin',
  CONTACT_ADDRESS: 'contact_address',

  // Contact - visibilité par canal
  CONTACT_EMAIL_VISIBLE: 'contact_email_visible',
  CONTACT_PHONE_VISIBLE: 'contact_phone_visible',
  CONTACT_WHATSAPP_VISIBLE: 'contact_whatsapp_visible',
  CONTACT_LINKEDIN_VISIBLE: 'contact_linkedin_visible',
  CONTACT_ADDRESS_VISIBLE: 'contact_address_visible',
} as const;

export type PublicSettings = {
  visibility: {
    company: boolean;
    portfolio: boolean;
    contact: boolean;
    features: boolean;
    howItWorks: boolean;
    diagnostic: boolean;
  };
  company: {
    name: I18nString;
    tagline: I18nString;
    description: I18nString;
    story: I18nString;
    values: I18nStringArray;
    image: string | null;
    slogan: I18nString;
  };
  contact: {
    email: string | null;
    phone: string | null;
    whatsapp: string | null;
    linkedin: string | null;
    address: string | null;
    emailVisible: boolean;
    phoneVisible: boolean;
    whatsappVisible: boolean;
    linkedinVisible: boolean;
    addressVisible: boolean;
  };
};

const LANGUAGES: Language[] = supportedLanguages.map((l) => l.code);

const DEFAULT_I18N: I18nString = {
  fr: '',
  en: '',
  de: '',
  zh: '',
};

const DEFAULT_STORY: I18nString = {
  fr: 'Open Digital Land est né de la volonté de rendre les technologies avancées accessibles et réellement utiles aux entreprises et aux institutions. Face à des environnements de plus en plus numériques et exigeants, nous avons fait le choix d\'une approche centrée sur les besoins réels des organisations. Chaque projet débute par une analyse approfondie des objectifs du client afin de proposer des solutions adaptées, sécurisées et évolutives. Notre mission est de créer un environnement technologique fiable permettant à nos partenaires de se concentrer sur leur cœur de métier tout en bénéficiant d\'outils modernes, performants et durables.',
  en: 'Open Digital Land was born from the desire to make advanced technologies accessible and truly useful to businesses and institutions. In an increasingly digital and demanding environment, we have chosen an approach focused on the real needs of organisations. Each project begins with an in-depth analysis of the client\'s objectives in order to propose adapted, secure and scalable solutions. Our mission is to create a reliable technological environment that allows our partners to focus on their core business while benefiting from modern, efficient and sustainable tools.',
  de: 'Open Digital Land entstand aus dem Wunsch, fortschrittliche Technologien für Unternehmen und Institutionen zugänglich und wirklich nützlich zu machen. In einer zunehmend digitalen und anspruchsvollen Umgebung haben wir uns für einen Ansatz entschieden, der sich an den tatsächlichen Bedürfnissen der Organisationen orientiert. Jedes Projekt beginnt mit einer gründlichen Analyse der Ziele des Kunden, um angepasste, sichere und skalierbare Lösungen anzubieten. Unsere Mission ist es, eine zuverlässige technologische Umgebung zu schaffen, die es unseren Partnern ermöglicht, sich auf ihr Kerngeschäft zu konzentrieren und gleichzeitig von modernen, leistungsstarken und nachhaltigen Werkzeugen zu profitieren.',
  zh: 'Open Digital Land 的诞生源于让先进技术真正为企业和机构所用、切实可用的愿景。在日益数字化、要求更高的环境中，我们选择以组织的真实需求为核心的方法。每个项目都从深入分析客户目标开始，以提供适配、安全且可扩展的解决方案。我们的使命是打造可靠的技术环境，让合作伙伴能够专注于核心业务，同时受益于现代、高效且可持续的工具。',
};

const DEFAULT_COMPANY_I18N = {
  name: { fr: 'Open Digital Land', en: 'Open Digital Land', de: 'Open Digital Land', zh: 'Open Digital Land' } as I18nString,
  tagline: { fr: 'Solutions digitales sur mesure', en: 'Tailored digital solutions', de: 'Maßgeschneiderte digitale Lösungen', zh: '定制数字解决方案' } as I18nString,
  description: { fr: 'Nous concevons des solutions innovantes qui transforment vos idées en réalités digitales.', en: 'We design innovative solutions that turn your ideas into digital reality.', de: 'Wir entwickeln innovative Lösungen, die Ihre Ideen in digitale Realität verwandeln.', zh: '我们设计创新解决方案，将您的想法转化为数字现实。' } as I18nString,
  story: DEFAULT_STORY,
  slogan: { fr: 'Votre partenaire tech de confiance', en: 'Your trusted tech partner', de: 'Ihr vertrauenswürdiger Tech-Partner', zh: '您值得信赖的技术伙伴' } as I18nString,
  values: { fr: ['Innovation', 'Qualité', 'Accompagnement', 'Transparence'], en: ['Innovation', 'Quality', 'Support', 'Transparency'], de: ['Innovation', 'Qualität', 'Begleitung', 'Transparenz'], zh: ['创新', '质量', '支持', '透明'] } as I18nStringArray,
};

const DEFAULT_PUBLIC_SETTINGS: PublicSettings = {
  visibility: {
    company: true,
    portfolio: true,
    contact: true,
    features: true,
    howItWorks: true,
    diagnostic: true,
  },
  company: {
    ...DEFAULT_COMPANY_I18N,
    image: null,
  },
  contact: {
    email: null,
    phone: null,
    whatsapp: null,
    linkedin: null,
    address: null,
    emailVisible: true,
    phoneVisible: true,
    whatsappVisible: true,
    linkedinVisible: false,
    addressVisible: false,
  },
};

function parseBool(val: string | null | undefined): boolean {
  if (!val) return false;
  return val.toLowerCase() === 'true' || val === '1';
}

function parseI18nString(val: string | null | undefined): I18nString {
  if (!val) return { ...DEFAULT_I18N };
  try {
    const parsed = JSON.parse(val);
    if (typeof parsed === 'object' && parsed !== null) {
      const result: I18nString = {};
      for (const lang of LANGUAGES) {
        if (typeof parsed[lang] === 'string') result[lang] = parsed[lang];
      }
      return Object.keys(result).length ? result : { fr: val };
    }
  } catch {
    // Legacy: plain string = fr
  }
  return { fr: val };
}

function parseI18nStringArray(val: string | null | undefined): I18nStringArray {
  if (!val) return {};
  try {
    const parsed = JSON.parse(val);
    if (typeof parsed === 'object' && parsed !== null) {
      const result: I18nStringArray = {};
      for (const lang of LANGUAGES) {
        if (Array.isArray(parsed[lang])) {
          result[lang] = parsed[lang].map(String);
        }
      }
      return Object.keys(result).length ? result : { fr: Array.isArray(parsed) ? parsed.map(String) : [] };
    }
    if (Array.isArray(parsed)) {
      return { fr: parsed.map(String) };
    }
  } catch {
    // Legacy
  }
  return {};
}

export function getI18nString(obj: I18nString, lang: Language): string {
  return obj[lang] ?? obj.fr ?? obj.en ?? obj.de ?? obj.zh ?? Object.values(obj)[0] ?? '';
}

export function getI18nStringArray(obj: I18nStringArray, lang: Language): string[] {
  const arr = obj[lang] ?? obj.fr ?? obj.en ?? obj.de ?? obj.zh ?? Object.values(obj)[0];
  return Array.isArray(arr) ? arr : [];
}

/**
 * Fusionne un I18nString stocké avec les valeurs par défaut.
 * Si une langue non-fr a la même valeur que fr (contenu non traduit), on utilise le défaut pour cette langue
 * afin que l'interface s'affiche entièrement dans la langue choisie.
 */
function mergeI18nString(stored: I18nString, defaultVal: I18nString): I18nString {
  const out: I18nString = {};
  const frVal = typeof stored.fr === 'string' ? stored.fr : '';
  for (const lang of LANGUAGES) {
    const s = stored[lang];
    const d = defaultVal[lang];
    const hasOwn = typeof s === 'string' && s.trim();
    const isSameAsFr = lang !== 'fr' && typeof s === 'string' && s.trim() === frVal.trim();
    out[lang] = (hasOwn && !isSameAsFr) ? s : (typeof d === 'string' ? d : '');
  }
  return out;
}

/**
 * Fusionne un I18nStringArray stocké avec les valeurs par défaut.
 * Si une langue non-fr a le même tableau que fr (non traduit), on utilise le défaut.
 */
function mergeI18nStringArray(stored: I18nStringArray, defaultVal: I18nStringArray): I18nStringArray {
  const out: I18nStringArray = {};
  const frArr = stored.fr;
  const frSame = Array.isArray(frArr) ? JSON.stringify(frArr) : '';
  for (const lang of LANGUAGES) {
    const s = stored[lang];
    const d = defaultVal[lang];
    const hasOwn = Array.isArray(s) && s.length > 0;
    const isSameAsFr = lang !== 'fr' && Array.isArray(s) && JSON.stringify(s) === frSame;
    out[lang] = (hasOwn && !isSameAsFr) ? s : (Array.isArray(d) ? d : []);
  }
  return out;
}

/** Parse title/description from portfolio - peut être JSON i18n ou string legacy */
export function parsePortfolioI18n(val: string | null | undefined): I18nString {
  if (!val || typeof val !== 'string') return {};
  const trimmed = val.trim();
  if (!trimmed) return {};
  try {
    if (trimmed.startsWith('{')) {
      const parsed = JSON.parse(val);
      if (typeof parsed === 'object' && parsed !== null) {
        const result: I18nString = {};
        for (const lang of LANGUAGES) {
          if (typeof parsed[lang] === 'string') result[lang] = parsed[lang];
        }
        const hasAnyContent = Object.values(result).some((v) => typeof v === 'string' && v.trim() !== '');
        if (!hasAnyContent) return {};
        return result;
      }
    }
  } catch {
    // legacy
  }
  return trimmed ? { fr: val } : {};
}

export function buildPublicSettingsFromDb(records: { key: string; value: string }[]): PublicSettings {
  const map = new Map(records.map((r) => [r.key, r.value]));
  const get = (key: string) => map.get(key) ?? null;

  return {
    visibility: {
      company: parseBool(get(SETTINGS_KEYS.VISIBILITY_COMPANY)) ?? DEFAULT_PUBLIC_SETTINGS.visibility.company,
      portfolio: parseBool(get(SETTINGS_KEYS.VISIBILITY_PORTFOLIO)) ?? DEFAULT_PUBLIC_SETTINGS.visibility.portfolio,
      contact: parseBool(get(SETTINGS_KEYS.VISIBILITY_CONTACT)) ?? DEFAULT_PUBLIC_SETTINGS.visibility.contact,
      features: parseBool(get(SETTINGS_KEYS.VISIBILITY_FEATURES)) ?? DEFAULT_PUBLIC_SETTINGS.visibility.features,
      howItWorks: parseBool(get(SETTINGS_KEYS.VISIBILITY_HOW_IT_WORKS)) ?? DEFAULT_PUBLIC_SETTINGS.visibility.howItWorks,
      diagnostic: parseBool(get(SETTINGS_KEYS.VISIBILITY_DIAGNOSTIC)) ?? DEFAULT_PUBLIC_SETTINGS.visibility.diagnostic,
    },
    company: {
      name: mergeI18nString(parseI18nString(get(SETTINGS_KEYS.COMPANY_NAME)) || {}, DEFAULT_COMPANY_I18N.name),
      tagline: mergeI18nString(parseI18nString(get(SETTINGS_KEYS.COMPANY_TAGLINE)) || {}, DEFAULT_COMPANY_I18N.tagline),
      description: mergeI18nString(parseI18nString(get(SETTINGS_KEYS.COMPANY_DESCRIPTION)) || {}, DEFAULT_COMPANY_I18N.description),
      story: mergeI18nString(parseI18nString(get(SETTINGS_KEYS.COMPANY_STORY)) || {}, DEFAULT_COMPANY_I18N.story),
      values: mergeI18nStringArray(parseI18nStringArray(get(SETTINGS_KEYS.COMPANY_VALUES)) || {}, DEFAULT_COMPANY_I18N.values),
      image: get(SETTINGS_KEYS.COMPANY_IMAGE) || null,
      slogan: mergeI18nString(parseI18nString(get(SETTINGS_KEYS.COMPANY_SLOGAN)) || {}, DEFAULT_COMPANY_I18N.slogan),
    },
    contact: {
      email: get(SETTINGS_KEYS.CONTACT_EMAIL) || null,
      phone: get(SETTINGS_KEYS.CONTACT_PHONE) || null,
      whatsapp: get(SETTINGS_KEYS.CONTACT_WHATSAPP) || null,
      linkedin: get(SETTINGS_KEYS.CONTACT_LINKEDIN) || null,
      address: get(SETTINGS_KEYS.CONTACT_ADDRESS) || null,
      emailVisible: parseBool(get(SETTINGS_KEYS.CONTACT_EMAIL_VISIBLE)) ?? true,
      phoneVisible: parseBool(get(SETTINGS_KEYS.CONTACT_PHONE_VISIBLE)) ?? true,
      whatsappVisible: parseBool(get(SETTINGS_KEYS.CONTACT_WHATSAPP_VISIBLE)) ?? true,
      linkedinVisible: parseBool(get(SETTINGS_KEYS.CONTACT_LINKEDIN_VISIBLE)) ?? false,
      addressVisible: parseBool(get(SETTINGS_KEYS.CONTACT_ADDRESS_VISIBLE)) ?? false,
    },
  };
}

export { DEFAULT_PUBLIC_SETTINGS };
