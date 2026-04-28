'use client';

import { useState } from 'react';
import { toast } from 'react-toastify';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/context/LanguageProvider';

interface SettingsFormProps {
  defaultTheme: string;
}

export default function SettingsForm({ defaultTheme }: SettingsFormProps) {
  const router = useRouter();
  const { t } = useLanguage();
  const [theme, setTheme] = useState(defaultTheme);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const response = await fetch('/api/settings/theme', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ theme }),
      });

      if (!response.ok) {
        throw new Error(t('admin.settings.error'));
      }

      toast.success(t('admin.settings.success'));
      router.refresh();
    } catch (error) {
      toast.error(t('admin.settings.error'));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="card bg-base-100 shadow-xl">
      <div className="card-body">
        <h2 className="card-title mb-4">{t('admin.settings.title')}</h2>
        <div className="form-control">
          <select
            className="select select-bordered"
            value={theme}
            onChange={(e) => setTheme(e.target.value)}
          >
            <option value="dark">{t('admin.settings.options.dark')}</option>
            <option value="retro">{t('admin.settings.options.retro')}</option>
            <option value="cyberpunk">{t('admin.settings.options.cyberpunk')}</option>
            <option value="valentine">{t('admin.settings.options.valentine')}</option>
            <option value="coffee">{t('admin.settings.options.coffee')}</option>
            <option value="business">{t('admin.settings.options.business')}</option>
          </select>
        </div>
        <div className="card-actions justify-end mt-4">
          <button
            onClick={handleSave}
            className="btn btn-primary"
            disabled={isSaving}
          >
            {isSaving ? (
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

