'use client';

import { useState } from 'react';
import { Palette, Eye, Building2, Mail, Trophy } from 'lucide-react';
import { useLanguage } from '@/context/LanguageProvider';
import SettingsForm from './SettingsForm';
import SettingsVisibilityToggles from './SettingsVisibilityToggles';
import SettingsCompanyForm from './SettingsCompanyForm';
import SettingsContactForm from './SettingsContactForm';
import SettingsPortfolioManager from './SettingsPortfolioManager';

export default function SettingsPage({ defaultTheme }: { defaultTheme: string }) {
  const [tab, setTab] = useState<string>('theme');
  const { t } = useLanguage();

  const TABS = [
    { id: 'theme', label: t('admin.settings.tabs.theme'), icon: Palette },
    { id: 'visibility', label: t('admin.settings.tabs.visibility'), icon: Eye },
    { id: 'company', label: t('admin.settings.tabs.company'), icon: Building2 },
    { id: 'contact', label: t('admin.settings.tabs.contact'), icon: Mail },
    { id: 'portfolio', label: t('admin.settings.tabs.portfolio'), icon: Trophy },
  ] as const;

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold mb-8">{t('admin.settings.pageTitle')}</h1>

      {/* Tabs */}
      <div className="tabs tabs-boxed bg-base-200 p-1 rounded-lg mb-8 flex flex-wrap gap-1">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            className={`tab gap-2 ${tab === id ? 'tab-active' : ''}`}
            onClick={() => setTab(id)}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      <div className="space-y-8">
        {tab === 'theme' && <SettingsForm defaultTheme={defaultTheme} />}
        {tab === 'visibility' && <SettingsVisibilityToggles />}
        {tab === 'company' && <SettingsCompanyForm />}
        {tab === 'contact' && <SettingsContactForm />}
        {tab === 'portfolio' && <SettingsPortfolioManager />}
      </div>
    </div>
  );
}
