import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import Features from '@/components/Features';
import HowItWorks from '@/components/HowItWorks';
import Diagnostic from '@/components/Diagnostic';
import CompanyPresentation from '@/components/CompanyPresentation';
import PortfolioSection from '@/components/PortfolioSection';
import ContactSection from '@/components/ContactSection';
import { getPublicSettings, getVisiblePortfolio } from '@/lib/getPublicData';

// Empêche le prerender statique (évite d'exiger la DB au build time)
export const dynamic = 'force-dynamic';

export default async function HomePage() {
  let settings;
  let portfolio: Awaited<ReturnType<typeof getVisiblePortfolio>> = [];

  try {
    [settings, portfolio] = await Promise.all([
      getPublicSettings(),
      getVisiblePortfolio(),
    ]);
  } catch (e) {
    console.warn('Failed to load public data:', e);
    settings = null;
  }

  const visibility = settings?.visibility ?? {
    company: true,
    portfolio: true,
    contact: true,
    features: true,
    howItWorks: true,
    diagnostic: true,
  };
  const company = settings?.company ?? {
    name: { fr: 'Open Digital Land', en: 'Open Digital Land', de: 'Open Digital Land', zh: 'Open Digital Land' },
    tagline: { fr: 'Solutions digitales sur mesure', en: 'Tailored digital solutions', de: 'Maßgeschneiderte digitale Lösungen', zh: '定制数字解决方案' },
    description: { fr: '', en: '', de: '', zh: '' },
    story: { fr: '', en: '', de: '', zh: '' },
    values: {},
    image: null,
    slogan: { fr: 'Votre partenaire tech de confiance', en: 'Your trusted tech partner', de: 'Ihr vertrauenswürdiger Tech-Partner', zh: '您值得信赖的技术伙伴' },
  };
  const contact = settings?.contact ?? {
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
  };

  return (
    <main className="min-h-screen">
      <Navbar
        showCompany={visibility.company}
        showPortfolio={visibility.portfolio}
        showContact={visibility.contact}
      />
      <Hero company={company} />
      {visibility.company && <CompanyPresentation company={company} />}
      {visibility.features && <Features />}
      {visibility.howItWorks && <HowItWorks />}
      {visibility.portfolio && portfolio.length > 0 && (
        <PortfolioSection items={portfolio} />
      )}
      {visibility.contact && <ContactSection contact={contact} />}
      {visibility.diagnostic && <Diagnostic />}
    </main>
  );
}
