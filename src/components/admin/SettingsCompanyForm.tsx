'use client';

import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { Building2 } from 'lucide-react';
import { useLanguage } from '@/context/LanguageProvider';
import { supportedLanguages } from '@/i18n/translations';
import type { PublicSettings, I18nString, I18nStringArray } from '@/lib/publicSettings';

export default function SettingsCompanyForm() {
  const [settings, setSettings] = useState<PublicSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editLang, setEditLang] = useState<'fr' | 'en' | 'de' | 'zh'>('fr');
  const [valuesByLang, setValuesByLang] = useState<Record<string, string>>({});

  useEffect(() => {
    fetch('/api/settings/public')
      .then((r) => r.json())
      .then((s: PublicSettings) => {
        setSettings(s);
        const v: Record<string, string> = {};
        for (const lang of supportedLanguages) {
          const arr = s.company.values[lang.code as keyof I18nStringArray];
          v[lang.code] = Array.isArray(arr) ? arr.join('\n') : '';
        }
        setValuesByLang(v);
      })
      .catch(() => setSettings(null))
      .finally(() => setLoading(false));
  }, []);

  const { t } = useLanguage();

  const handleSave = async () => {
    if (!settings) return;
    const values: I18nStringArray = {};
    for (const lang of supportedLanguages) {
      const text = valuesByLang[lang.code] || '';
      values[lang.code as keyof I18nStringArray] = text.split('\n').map((v) => v.trim()).filter(Boolean);
    }
    const company = {
      ...settings.company,
      values,
    };
    setSaving(true);
    try {
      const res = await fetch('/api/settings/public', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ company }),
      });
      if (!res.ok) throw new Error('Error');
      setSettings({ ...settings, company });
      toast.success(t('admin.settings.companySaved'));
    } catch {
      toast.error(t('admin.settings.saveError'));
    } finally {
      setSaving(false);
    }
  };

  const update = (field: keyof PublicSettings['company'], value: I18nString | I18nStringArray | string | null) => {
    if (!settings) return;
    if (field === 'image') {
      setSettings({ ...settings, company: { ...settings.company, image: value as string | null } });
      return;
    }
    if (field === 'values') return; // handled by valuesByLang
    const current = settings.company[field] as I18nString;
    const next = { ...current, [editLang]: value };
    setSettings({ ...settings, company: { ...settings.company, [field]: next } });
  };

  const getField = (field: keyof PublicSettings['company']): string => {
    if (!settings) return '';
    const val = settings.company[field];
    if (field === 'values') return valuesByLang[editLang] || '';
    if (typeof val === 'object' && val !== null && !Array.isArray(val)) {
      return (val as I18nString)[editLang as keyof I18nString] || '';
    }
    return '';
  };

  const setField = (field: keyof PublicSettings['company'], value: string) => {
    if (field === 'values') {
      setValuesByLang((prev) => ({ ...prev, [editLang]: value }));
      return;
    }
    update(field, value);
  };

  if (loading || !settings) return <div className="loading loading-dots"></div>;

  const c = settings.company;

  return (
    <div className="card bg-base-100 shadow-xl">
      <div className="card-body">
        <h2 className="card-title flex items-center gap-2">
          <Building2 className="w-5 h-5" />
          {t('admin.settings.companyTitle')}
        </h2>
        <p className="text-base-content/70 text-sm">
          {t('admin.settings.companyDesc')}
        </p>
        <div className="divider"></div>

        {/* Onglets langues */}
        <div className="tabs tabs-boxed bg-base-200 p-1">
          {supportedLanguages.map((lang) => (
            <button
              key={lang.code}
              className={`tab ${editLang === lang.code ? 'tab-active' : ''}`}
              onClick={() => setEditLang(lang.code as typeof editLang)}
            >
              {lang.label}
            </button>
          ))}
        </div>
        <p className="text-sm text-base-content/60">
          {t('admin.settings.editLanguage')}: <strong>{supportedLanguages.find((l) => l.code === editLang)?.label}</strong>
        </p>

        <div className="form-control space-y-4 mt-4">
          <div>
            <label className="label">
              <span className="label-text">{t('admin.settings.companyName')}</span>
            </label>
            <input
              type="text"
              className="input input-bordered w-full"
              value={getField('name')}
              onChange={(e) => setField('name', e.target.value)}
              placeholder="Open Digital Land"
            />
          </div>
          <div>
            <label className="label">
              <span className="label-text">{t('admin.settings.companySlogan')}</span>
            </label>
            <input
              type="text"
              className="input input-bordered w-full"
              value={getField('slogan')}
              onChange={(e) => setField('slogan', e.target.value)}
              placeholder="Votre partenaire tech de confiance"
            />
          </div>
          <div>
            <label className="label">
              <span className="label-text">{t('admin.settings.companyTagline')}</span>
            </label>
            <input
              type="text"
              className="input input-bordered w-full"
              value={getField('tagline')}
              onChange={(e) => setField('tagline', e.target.value)}
              placeholder="Solutions digitales sur mesure"
            />
          </div>
          <div>
            <label className="label">
              <span className="label-text">{t('admin.settings.companyDescription')}</span>
            </label>
            <textarea
              className="textarea textarea-bordered w-full"
              rows={3}
              value={getField('description')}
              onChange={(e) => setField('description', e.target.value)}
              placeholder="Nous concevons des solutions innovantes..."
            />
          </div>
          <div>
            <label className="label">
              <span className="label-text">{t('admin.settings.companyStory')}</span>
            </label>
            <textarea
              className="textarea textarea-bordered w-full"
              rows={5}
              value={getField('story')}
              onChange={(e) => setField('story', e.target.value)}
              placeholder="Racontez votre parcours, votre philosophie..."
            />
          </div>
          <div>
            <label className="label">
              <span className="label-text">{t('admin.settings.companyValues')}</span>
            </label>
            <textarea
              className="textarea textarea-bordered w-full"
              rows={4}
              value={getField('values')}
              onChange={(e) => setField('values', e.target.value)}
              placeholder="Innovation&#10;Qualité&#10;Accompagnement&#10;Transparence"
            />
          </div>
          <div>
            <label className="label">
              <span className="label-text">{t('admin.settings.companyImage')}</span>
            </label>
            <input
              type="url"
              className="input input-bordered w-full"
              value={c.image || ''}
              onChange={(e) => update('image', e.target.value || '')}
              placeholder="https://..."
            />
          </div>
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
