'use client';

import Link from 'next/link';
import { Gem, Menu, X } from 'lucide-react';
import { useState, useRef, useLayoutEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ThemeSwitcher from './ThemeSwitcher';
import { useLanguage } from '@/context/LanguageProvider';
import LanguageSwitcher from './LanguageSwitcher';

/** Écart minimal (px) entre la zone logo et le bloc navigation */
const LOGO_NAV_GAP_PX = 10;

/** Réservé pour la mesure (icônes langue + thème, ~ deux btn-circle) */
function SwitcherPlaceholders() {
  return (
    <div className="flex items-center gap-1 shrink-0" aria-hidden>
      <div className="btn btn-circle btn-ghost pointer-events-none opacity-0 w-10 min-h-10 p-0" />
      <div className="btn btn-circle btn-ghost pointer-events-none opacity-0 w-10 min-h-10 p-0" />
    </div>
  );
}

interface NavbarProps {
  showCompany?: boolean;
  showPortfolio?: boolean;
  showContact?: boolean;
}

function NavLinks({
  showCompany,
  showPortfolio,
  showContact,
}: {
  showCompany: boolean;
  showPortfolio: boolean;
  showContact: boolean;
}) {
  const { t } = useLanguage();
  return (
    <>
      {showCompany && (
        <Link href="/#company" className="btn btn-ghost min-w-0 px-1.5 sm:px-2 text-sm whitespace-nowrap">
          {t('nav.company')}
        </Link>
      )}
      <Link href="/#features" className="btn btn-ghost min-w-0 px-1.5 sm:px-2 text-sm whitespace-nowrap">
        {t('nav.features')}
      </Link>
      <Link href="/#how-it-works" className="btn btn-ghost min-w-0 px-1.5 sm:px-2 text-sm whitespace-nowrap">
        {t('nav.howItWorks')}
      </Link>
      {showPortfolio && (
        <Link href="/#portfolio" className="btn btn-ghost min-w-0 px-1.5 sm:px-2 text-sm whitespace-nowrap">
          {t('nav.portfolio')}
        </Link>
      )}
      {showContact && (
        <Link href="/#contact" className="btn btn-ghost min-w-0 px-1.5 sm:px-2 text-sm whitespace-nowrap">
          {t('nav.contact')}
        </Link>
      )}
      <Link href="/#diagnostic" className="btn btn-ghost min-w-0 px-1.5 sm:px-2 text-sm whitespace-nowrap">
        {t('nav.diagnostic')}
      </Link>
      <Link href="/submit" className="btn btn-primary min-w-0 px-2 text-sm whitespace-nowrap">
        {t('nav.submitNeed')}
      </Link>
    </>
  );
}

function DesktopNavBar({
  showCompany,
  showPortfolio,
  showContact,
}: {
  showCompany: boolean;
  showPortfolio: boolean;
  showContact: boolean;
}) {
  return (
    <div className="flex items-center gap-1 xl:gap-2 2xl:gap-3 shrink-0 min-w-0">
      <NavLinks showCompany={showCompany} showPortfolio={showPortfolio} showContact={showContact} />
      <LanguageSwitcher />
      <ThemeSwitcher />
    </div>
  );
}

export default function Navbar({ showCompany = true, showPortfolio = true, showContact = true }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  /** true = burger + langue/thème compacts — défaut optimiste : barre complète jusqu’à mesure */
  const [useCompactNav, setUseCompactNav] = useState(false);
  const { t, language } = useLanguage();

  const containerRef = useRef<HTMLDivElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const measureNavRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);

  const updateLayout = useCallback(() => {
    const container = containerRef.current;
    const logo = logoRef.current;
    const measure = measureNavRef.current;
    if (!container || !logo || !measure) return;

    const cs = getComputedStyle(container);
    const padL = parseFloat(cs.paddingLeft) || 0;
    const padR = parseFloat(cs.paddingRight) || 0;
    const innerWidth = container.clientWidth - padL - padR;
    // Espace pour la colonne droite : `gap-2.5` sur le flex = 10px (évite parseFloat sur "0.625rem" etc.)
    const available = innerWidth - logo.offsetWidth - LOGO_NAV_GAP_PX;
    const needed = measure.scrollWidth;

    setUseCompactNav(needed > available + 0.5);
  }, []);

  const scheduleLayout = useCallback(() => {
    if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      updateLayout();
    });
  }, [updateLayout]);

  useLayoutEffect(() => {
    scheduleLayout();
    const t = window.setTimeout(() => scheduleLayout(), 0);
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      void document.fonts.ready.then(() => scheduleLayout());
    }
    const ro = new ResizeObserver(() => scheduleLayout());
    if (containerRef.current) ro.observe(containerRef.current);
    if (logoRef.current) ro.observe(logoRef.current);
    if (measureNavRef.current) ro.observe(measureNavRef.current);
    window.addEventListener('resize', scheduleLayout);
    return () => {
      window.clearTimeout(t);
      ro.disconnect();
      window.removeEventListener('resize', scheduleLayout);
      if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    };
  }, [scheduleLayout, language, showCompany, showPortfolio, showContact]);

  useLayoutEffect(() => {
    if (!useCompactNav && mobileMenuOpen) setMobileMenuOpen(false);
  }, [useCompactNav, mobileMenuOpen]);

  return (
    <>
      <nav className="navbar sticky top-0 z-50 bg-base-100 shadow-lg backdrop-blur-sm bg-opacity-90 overflow-x-clip">
        <div
          ref={containerRef}
          className="container mx-auto px-2 xs:px-3 sm:px-4 max-w-full min-w-0 flex flex-nowrap items-center gap-2.5"
        >
          {/* w-max : mesure = largeur réelle du logo (pas flex-1 qui avalait tout l’espace → burger permanent) */}
          <div ref={logoRef} className="min-w-0 w-max shrink-0">
            <Link href="/" className="btn btn-ghost normal-case min-w-0 px-1 xs:px-2 sm:px-3 md:px-4 py-1 sm:py-2 inline-flex max-w-full">
              <motion.div
                whileHover={{ scale: 1.03, rotate: 1 }}
                whileTap={{ scale: 0.98 }}
                className="flex items-center gap-1 sm:gap-1.5 md:gap-2 min-w-0"
              >
                <Gem className="w-4 h-4 xs:w-5 xs:h-5 sm:w-5 sm:h-5 md:w-6 md:h-6 text-primary animate-pulse shrink-0" />
                <span className="font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent whitespace-nowrap overflow-hidden text-ellipsis text-xs sm:text-sm md:text-base lg:text-lg">
                  <span className="sm:hidden">💎 ODL</span>
                  <span className="hidden sm:inline">{t('common.appName')}</span>
                </span>
              </motion.div>
            </Link>
          </div>

          {/* Mesure hors viewport : w-max pour ne pas être contraint par la largeur de l’écran */}
          <div
            ref={measureNavRef}
            className="pointer-events-none fixed -left-[10000px] top-0 z-[-1] flex w-max max-w-none flex-nowrap shrink-0 opacity-0"
            aria-hidden
          >
            <div className="flex w-max flex-nowrap items-center gap-1 xl:gap-2 2xl:gap-3">
              <NavLinks showCompany={showCompany} showPortfolio={showPortfolio} showContact={showContact} />
              <SwitcherPlaceholders />
            </div>
          </div>

          <div className="flex min-w-0 flex-1 justify-end">
            {!useCompactNav && (
              <DesktopNavBar
                showCompany={showCompany}
                showPortfolio={showPortfolio}
                showContact={showContact}
              />
            )}

            {useCompactNav && (
              <div className="flex items-center gap-0.5 xs:gap-1 shrink-0">
                <LanguageSwitcher />
                <ThemeSwitcher />
                <button
                  type="button"
                  className="btn btn-ghost btn-square shrink-0"
                  aria-expanded={mobileMenuOpen}
                  aria-label={mobileMenuOpen ? t('common.close') : 'Menu'}
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                >
                  {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>

      <AnimatePresence>
        {mobileMenuOpen && useCompactNav && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-black/50 z-30"
              onClick={() => setMobileMenuOpen(false)}
            />
            <motion.div
              initial={{ y: '-100%' }}
              animate={{ y: 0 }}
              exit={{ y: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-x-0 top-16 z-40 bg-base-100 shadow-2xl max-h-[calc(100vh-4rem)] overflow-y-auto"
            >
              <div className="container mx-auto px-4 pt-4 pb-6 space-y-1">
                <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-4 pb-4 mb-2 border-b border-base-300">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wide text-base-content/60">
                      {t('language.label')}
                    </span>
                    <LanguageSwitcher onAfterSelect={() => setMobileMenuOpen(false)} />
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wide text-base-content/60">
                      {t('themes.menuTitle')}
                    </span>
                    <ThemeSwitcher onAfterSelect={() => setMobileMenuOpen(false)} />
                  </div>
                </div>
                {showCompany && (
                  <Link
                    href="/#company"
                    className="flex items-center justify-center text-center btn btn-ghost w-full min-h-12 rounded-lg"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {t('nav.company')}
                  </Link>
                )}
                <Link
                  href="/#features"
                  className="flex items-center justify-center text-center btn btn-ghost w-full min-h-12 rounded-lg"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {t('nav.features')}
                </Link>
                <Link
                  href="/#how-it-works"
                  className="flex items-center justify-center text-center btn btn-ghost w-full min-h-12 rounded-lg"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {t('nav.howItWorks')}
                </Link>
                {showPortfolio && (
                  <Link
                    href="/#portfolio"
                    className="flex items-center justify-center text-center btn btn-ghost w-full min-h-12 rounded-lg"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {t('nav.portfolio')}
                  </Link>
                )}
                {showContact && (
                  <Link
                    href="/#contact"
                    className="flex items-center justify-center text-center btn btn-ghost w-full min-h-12 rounded-lg"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {t('nav.contact')}
                  </Link>
                )}
                <Link
                  href="/#diagnostic"
                  className="flex items-center justify-center text-center btn btn-ghost w-full min-h-12 rounded-lg"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {t('nav.diagnostic')}
                </Link>
                <Link
                  href="/submit"
                  className="flex items-center justify-center btn btn-primary w-full h-12"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {t('nav.submitNeed')}
                </Link>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
