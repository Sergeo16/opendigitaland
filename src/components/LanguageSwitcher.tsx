'use client';

import { Languages } from 'lucide-react';
import { useLanguage } from '@/context/LanguageProvider';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { ensureLanguage } from '@/i18n/translations';
import type { Language } from '@/i18n/translations';

/** Persiste la langue immédiatement (cookie, localStorage, document) pour que toute la plateforme se mette à jour */
function persistLanguage(code: Language) {
  if (typeof document === 'undefined') return;
  document.cookie = `language=${code}; path=/; max-age=31536000; SameSite=Lax`;
  localStorage.setItem('language', code);
  document.documentElement.lang = code;
}

interface LanguageSwitcherProps {
  /** Appelé après sélection (ex. pour fermer le menu mobile parent) */
  onAfterSelect?: () => void;
}

export default function LanguageSwitcher({ onAfterSelect }: LanguageSwitcherProps = {}) {
  const router = useRouter();
  const { language, setLanguage, languages, t } = useLanguage();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);

  const handleSelectLanguage = (code: Language) => {
    setOpen(false);
    menuRef.current?.blur();
    onAfterSelect?.();
    if (code === language) return;
    const lang = ensureLanguage(code);
    persistLanguage(lang);
    setLanguage(lang);
    router.refresh();
  };

  // Fermer au clic extérieur / Échap
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    const onPointerDownOutside = (e: MouseEvent | TouchEvent) => {
      const el = dropdownRef.current;
      if (!el) return;
      if (e.target instanceof Node && !el.contains(e.target)) setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('mousedown', onPointerDownOutside);
    window.addEventListener('touchstart', onPointerDownOutside, { passive: true });
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('mousedown', onPointerDownOutside);
      window.removeEventListener('touchstart', onPointerDownOutside);
    };
  }, [open]);

  return (
    <div ref={dropdownRef} className={`dropdown dropdown-end relative z-[120] ${open ? 'dropdown-open' : ''}`}>
      {open && (
        <button
          type="button"
          aria-label={t('common.close')}
          className="fixed inset-x-0 bottom-0 top-16 z-[118] bg-black/50 md:hidden"
          onClick={() => setOpen(false)}
        />
      )}
      <button
        type="button"
        className="btn btn-ghost btn-circle relative z-[121]"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen((o) => !o);
        }}
      >
        <Languages className="w-5 h-5" />
      </button>
      <ul
        ref={menuRef}
        tabIndex={0}
        role="menu"
        className={`
          menu p-2 rounded-box transition-opacity
          max-md:fixed max-md:left-3 max-md:right-3 max-md:top-[4.25rem] max-md:z-[125] max-md:max-h-[min(60vh,24rem)] max-md:overflow-y-auto
          max-md:w-auto max-md:min-w-[min(100%,18rem)] max-md:shadow-2xl max-md:border-2 max-md:border-base-300 max-md:bg-base-100 max-md:ring-2 max-md:ring-primary/20
          md:absolute md:left-1/2 md:top-full md:mt-2 md:-translate-x-1/2 md:w-44 md:z-[125]
          shadow-lg bg-base-100 border border-base-300
          ${open ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'}
        `}
      >
        <li className="menu-title px-3 py-1 text-xs uppercase tracking-wide text-base-content/70 max-md:text-sm">
          {t('language.label')}
        </li>
        {languages.map((lang) => (
          <li key={lang.code}>
            <button
              type="button"
              role="menuitem"
              className={`min-h-12 max-md:text-base max-md:py-3 ${language === lang.code ? 'active font-semibold' : ''}`}
              onPointerDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleSelectLanguage(lang.code);
              }}
            >
              {lang.label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}


