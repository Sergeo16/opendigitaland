'use client';

import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { Mail, Phone, MessageCircle, Linkedin, MapPin } from 'lucide-react';
import { useLanguage } from '@/context/LanguageProvider';
import type { PublicSettings } from '@/lib/publicSettings';

export default function SettingsContactForm() {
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

  const handleSave = async () => {
    if (!settings) return;
    setSaving(true);
    try {
      const res = await fetch('/api/settings/public', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ contact: settings.contact }),
      });
      if (!res.ok) throw new Error('Error');
      toast.success(t('admin.settings.contactSaved'));
    } catch {
      toast.error(t('admin.settings.saveError'));
    } finally {
      setSaving(false);
    }
  };

  const update = (field: keyof PublicSettings['contact'], value: string | boolean) => {
    if (!settings) return;
    setSettings({
      ...settings,
      contact: { ...settings.contact, [field]: value },
    });
  };

  if (loading || !settings) return <div className="loading loading-dots"></div>;

  const c = settings.contact;

  const channels = [
    { key: 'email' as const, labelKey: 'contact.email', icon: Mail, placeholder: 'contact@exemple.com', value: c.email },
    {
      key: 'phone' as const,
      labelKey: 'admin.settings.contactPhone',
      icon: Phone,
      placeholder: '+33 6 12 34 56 78',
      value: c.phone,
    },
    {
      key: 'whatsapp' as const,
      labelKey: 'admin.settings.contactWhatsapp',
      icon: MessageCircle,
      placeholder: '33612345678',
      value: c.whatsapp,
    },
    {
      key: 'linkedin' as const,
      labelKey: 'admin.settings.contactLinkedin',
      icon: Linkedin,
      placeholder: 'https://linkedin.com/in/...',
      value: c.linkedin,
    },
    {
      key: 'address' as const,
      labelKey: 'admin.settings.contactAddress',
      icon: MapPin,
      placeholder: '123 rue Example, 75001 Paris',
      value: c.address,
    },
  ];

  return (
    <div className="card bg-base-100 shadow-xl">
      <div className="card-body">
        <h2 className="card-title flex items-center gap-2">
          <Mail className="w-5 h-5" />
          {t('admin.settings.contactTitle')}
        </h2>
        <p className="text-base-content/70 text-sm">
          {t('admin.settings.contactDesc')}
        </p>
        <div className="divider"></div>
        <div className="space-y-4">
          {channels.map(({ key, labelKey, icon: Icon, placeholder, value }) => {
            const visibleKey = `${key}Visible` as keyof PublicSettings['contact'];
            const isVisible = settings.contact[visibleKey] as boolean;
            return (
              <div key={key} className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                <div className="flex-1 w-full">
                  <label className="label py-0">
                    <span className="label-text flex items-center gap-2">
                      <Icon className="w-4 h-4" /> {t(labelKey)}
                    </span>
                  </label>
                  <input
                    type="text"
                    className="input input-bordered w-full"
                    value={value || ''}
                    onChange={(e) => update(key, e.target.value)}
                    placeholder={placeholder}
                  />
                </div>
                <label className="flex items-center gap-2 shrink-0">
                  <input
                    type="checkbox"
                    className="toggle toggle-sm toggle-primary"
                    checked={isVisible}
                    onChange={(e) => update(visibleKey, e.target.checked)}
                  />
                  <span className="text-sm">{t('admin.settings.visible')}</span>
                </label>
              </div>
            );
          })}
        </div>
        <div className="card-actions justify-end mt-4">
          <button
            onClick={handleSave}
            className="btn btn-primary"
            disabled={saving}
          >
            {saving ? (
              <>
                <span className="loading loading-spinner"></span>
                {t('admin.settings.saving')}
              </>
            ) : (
              t('admin.settings.save')
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
