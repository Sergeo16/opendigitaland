'use client';

import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { Eye, EyeOff } from 'lucide-react';
import { useLanguage } from '@/context/LanguageProvider';
import type { PublicSettings } from '@/lib/publicSettings';

export default function SettingsVisibilityToggles() {
  const [settings, setSettings] = useState<PublicSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch('/api/settings/public')
      .then((r) => r.json())
      .then(setSettings)
      .catch(() => setSettings(null))
      .finally(() => setLoading(false));
  }, []);

  const { t } = useLanguage();

  const toggle = async (key: keyof PublicSettings['visibility'], value: boolean) => {
    if (!settings) return;
    setSaving(true);
    const next = { ...settings, visibility: { ...settings.visibility, [key]: value } };
    setSettings(next);
    try {
      const res = await fetch('/api/settings/public', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ visibility: next.visibility }),
      });
      if (!res.ok) throw new Error('Error');
      toast.success(t('admin.settings.visibilityUpdated'));
    } catch {
      setSettings(settings);
      toast.error(t('admin.settings.updateError'));
    } finally {
      setSaving(false);
    }
  };

  if (loading || !settings) return <div className="loading loading-dots"></div>;

  const items: { key: keyof PublicSettings['visibility']; labelKey: string }[] = [
    { key: 'company', labelKey: 'admin.settings.visibilityCompany' },
    { key: 'portfolio', labelKey: 'admin.settings.visibilityPortfolio' },
    { key: 'contact', labelKey: 'admin.settings.visibilityContact' },
    { key: 'features', labelKey: 'admin.settings.visibilityFeatures' },
    { key: 'howItWorks', labelKey: 'admin.settings.visibilityHowItWorks' },
    { key: 'diagnostic', labelKey: 'admin.settings.visibilityDiagnostic' },
  ];

  return (
    <div className="card bg-base-100 shadow-xl">
      <div className="card-body">
        <h2 className="card-title flex items-center gap-2">
          <Eye className="w-5 h-5" />
          {t('admin.settings.visibilityTitle')}
        </h2>
        <p className="text-base-content/70 text-sm">
          {t('admin.settings.visibilityDesc')}
        </p>
        <div className="divider"></div>
        <div className="space-y-4">
          {items.map(({ key, labelKey }) => (
            <div key={key} className="flex items-center justify-between gap-4">
              <span>{t(labelKey)}</span>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  className="toggle toggle-primary"
                  checked={settings.visibility[key]}
                  onChange={(e) => toggle(key, e.target.checked)}
                  disabled={saving}
                />
                <span className="text-sm">
                  {settings.visibility[key] ? (
                    <span className="text-success flex items-center gap-1">
                      <Eye className="w-4 h-4" /> {t('admin.settings.visible')}
                    </span>
                  ) : (
                    <span className="text-base-content/60 flex items-center gap-1">
                      <EyeOff className="w-4 h-4" /> {t('admin.settings.hidden')}
                    </span>
                  )}
                </span>
              </label>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
