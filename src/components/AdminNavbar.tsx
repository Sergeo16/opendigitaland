'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Gem, LogOut, Menu, Settings, User, X } from 'lucide-react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ThemeSwitcher from './ThemeSwitcher';
import { useLanguage } from '@/context/LanguageProvider';
import LanguageSwitcher from './LanguageSwitcher';

export default function AdminNavbar() {
  const router = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { t } = useLanguage();

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/ss91/login');
  };

  const navLinks = (
    <>
      <Link href="/ss91" className="btn btn-ghost min-w-0 px-1.5 sm:px-2 text-sm">
        {t('admin.navbar.dashboard')}
      </Link>
      <Link href="/ss91/leads" className="btn btn-ghost min-w-0 px-1.5 sm:px-2 text-sm">
        {t('admin.navbar.leads')}
      </Link>
      <Link href="/ss91/users" className="btn btn-ghost min-w-0 px-1.5 sm:px-2 text-sm">
        {t('admin.navbar.users')}
      </Link>
      <Link href="/ss91/settings" className="btn btn-ghost min-w-0 px-1.5 sm:px-2 text-sm">
        {t('admin.navbar.settings')}
      </Link>
    </>
  );

  return (
    <>
      <nav className="navbar sticky top-0 z-50 bg-base-100 shadow-lg backdrop-blur-sm bg-opacity-90 overflow-x-clip">
        <div className="container mx-auto px-2 xs:px-3 sm:px-4 max-w-full min-w-0 flex-nowrap gap-2">
          <div className="flex-1 min-w-0">
            <Link href="/ss91" className="btn btn-ghost normal-case min-w-0 px-1 xs:px-2 sm:px-3 py-1 sm:py-2">
              <motion.div
                whileHover={{ scale: 1.03, rotate: 1 }}
                whileTap={{ scale: 0.98 }}
                className="flex items-center gap-1 sm:gap-1.5 md:gap-2 min-w-0"
              >
                <Gem className="w-4 h-4 xs:w-5 xs:h-5 md:w-6 md:h-6 text-primary animate-pulse shrink-0" />
                <span className="font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent whitespace-nowrap overflow-hidden text-ellipsis text-xs sm:text-sm md:text-base lg:text-lg max-w-[9rem] xs:max-w-[12rem] sm:max-w-none">
                  <span className="md:hidden">💎 ODL</span>
                  <span className="hidden md:inline">{t('common.appName')}</span>
                </span>
                <span className="badge badge-error badge-sm shrink-0 hidden xs:inline-flex">{t('admin.badge')}</span>
              </motion.div>
            </Link>
          </div>

          {/* Desktop : liens inline uniquement sur très large écran */}
          <div className="hidden 2xl:flex flex-none items-center gap-1 sm:gap-2 md:gap-4 shrink-0 min-w-0">
            {navLinks}
            <LanguageSwitcher />
            <ThemeSwitcher />

            <div className="dropdown dropdown-end shrink-0">
              <label tabIndex={0} className="btn btn-ghost btn-circle avatar p-0">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-primary text-primary-content flex items-center justify-center">
                  <User className="w-4 h-4 sm:w-6 sm:h-6" />
                </div>
              </label>
              <ul
                tabIndex={0}
                className="dropdown-content menu p-2 shadow-lg bg-base-100 rounded-box w-52"
              >
                <li>
                  <button onClick={() => router.push('/ss91/settings')}>
                    <Settings className="w-4 h-4" />
                    {t('admin.navbar.settingsAction')}
                  </button>
                </li>
                <li>
                  <button onClick={handleLogout}>
                    <LogOut className="w-4 h-4" />
                    {t('admin.navbar.logout')}
                  </button>
                </li>
              </ul>
            </div>
          </div>

          {/* Burger + raccourcis compacts sous 2xl */}
          <div className="flex 2xl:hidden flex-none items-center gap-1 shrink-0">
            <LanguageSwitcher />
            <ThemeSwitcher />
            <div className="dropdown dropdown-end shrink-0">
              <label tabIndex={0} className="btn btn-ghost btn-circle avatar p-0">
                <div className="w-8 h-8 rounded-full bg-primary text-primary-content flex items-center justify-center">
                  <User className="w-4 h-4" />
                </div>
              </label>
              <ul
                tabIndex={0}
                className="dropdown-content menu p-2 shadow-lg bg-base-100 rounded-box w-52 z-[60]"
              >
                <li>
                  <button onClick={() => router.push('/ss91/settings')}>
                    <Settings className="w-4 h-4" />
                    {t('admin.navbar.settingsAction')}
                  </button>
                </li>
                <li>
                  <button onClick={handleLogout}>
                    <LogOut className="w-4 h-4" />
                    {t('admin.navbar.logout')}
                  </button>
                </li>
              </ul>
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-square shrink-0"
              aria-label="Menu"
              onClick={() => setMobileMenuOpen((o) => !o)}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </nav>

      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-black/50 z-30 2xl:hidden"
              onClick={() => setMobileMenuOpen(false)}
            />
            <motion.div
              initial={{ y: '-100%' }}
              animate={{ y: 0 }}
              exit={{ y: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-x-0 top-16 z-40 2xl:hidden bg-base-100 shadow-2xl max-h-[calc(100vh-4rem)] overflow-y-auto"
            >
              <div className="container mx-auto px-4 py-6 space-y-1">
                <Link
                  href="/ss91"
                  className="flex items-center justify-center btn btn-ghost w-full min-h-12 rounded-lg"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {t('admin.navbar.dashboard')}
                </Link>
                <Link
                  href="/ss91/leads"
                  className="flex items-center justify-center btn btn-ghost w-full min-h-12 rounded-lg"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {t('admin.navbar.leads')}
                </Link>
                <Link
                  href="/ss91/users"
                  className="flex items-center justify-center btn btn-ghost w-full min-h-12 rounded-lg"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {t('admin.navbar.users')}
                </Link>
                <Link
                  href="/ss91/settings"
                  className="flex items-center justify-center btn btn-ghost w-full min-h-12 rounded-lg"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {t('admin.navbar.settings')}
                </Link>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
