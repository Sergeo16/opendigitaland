import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from '@/context/ThemeProvider';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { prisma } from '@/lib/prisma';
import WorkersInitializer from '@/components/WorkersInitializer';
import { LanguageProvider } from '@/context/LanguageProvider';
import { ensureLanguage } from '@/i18n/translations';
import { cookies, headers } from 'next/headers';

// Empêche le prerender statique (évite d'exiger la DB au build time)
export const dynamic = 'force-dynamic';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: '💎 Open Digital Land - Solutions sur mesure',
  description: 'Plateforme pour recueillir les besoins clients et produire des propositions sur-mesure via IA',
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const headerList = headers();
  const acceptLanguage = headerList.get('accept-language');
  const cookieLang = cookies().get('language')?.value;
  const browserLanguage = acceptLanguage?.split(',')?.[0];
  const defaultLanguage = ensureLanguage(cookieLang || browserLanguage);

  // Get default theme from settings
  let defaultTheme = 'dark';
  try {
    const defaultThemeSetting = await prisma.appSettings.findUnique({
      where: { key: 'defaultTheme' },
    });
    defaultTheme = defaultThemeSetting?.value || 'dark';
  } catch (error) {
    // Si la base de données n'est pas encore prête, utiliser le thème par défaut
    console.warn('Impossible de charger le thème depuis la base de données:', error);
  }

  return (
    <html lang={defaultLanguage} suppressHydrationWarning>
      <body className={inter.className} suppressHydrationWarning>
        <LanguageProvider defaultLanguage={defaultLanguage}>
          <WorkersInitializer />
          <ThemeProvider defaultTheme={defaultTheme}>
            {children}
            <ToastContainer
              position="top-right"
              autoClose={5000}
              hideProgressBar={false}
              newestOnTop={false}
              closeOnClick
              rtl={false}
              pauseOnFocusLoss
              draggable
              pauseOnHover
              theme="dark"
            />
          </ThemeProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}

