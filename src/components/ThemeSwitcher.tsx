'use client';

import { Palette } from 'lucide-react';
import { useTheme } from '@/context/ThemeProvider';
import { useLanguage } from '@/context/LanguageProvider';
import { useEffect, useRef, useState } from 'react';

interface ThemeSwitcherProps {
  /** Appelé après sélection (ex. pour fermer le menu mobile parent) */
  onAfterSelect?: () => void;
}

export default function ThemeSwitcher({ onAfterSelect }: ThemeSwitcherProps = {}) {
  const { theme, setTheme } = useTheme();
  const { t } = useLanguage();
  const dropdownRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);
  const [open, setOpen] = useState(false);
  const themes = [
    { value: 'dark', label: t('themes.dark') },
    { value: 'retro', label: t('themes.retro') },
    { value: 'cyberpunk', label: t('themes.cyberpunk') },
    { value: 'valentine', label: t('themes.valentine') },
    { value: 'coffee', label: t('themes.coffee') },
    { value: 'business', label: t('themes.business') },
    { value: 'system', label: t('themes.system') },
  ];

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
      {/* Voile sous la barre : options bien lisibles sur petit écran */}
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
        <Palette className="w-5 h-5" />
      </button>
      <ul
        ref={menuRef}
        tabIndex={0}
        role="menu"
        className={`
          menu p-2 rounded-box transition-opacity
          max-md:fixed max-md:left-3 max-md:right-3 max-md:top-[4.25rem] max-md:z-[125] max-md:max-h-[min(75vh,32rem)] max-md:overflow-y-auto
          max-md:w-auto max-md:min-w-[min(100%,20rem)] max-md:shadow-2xl max-md:border-2 max-md:border-base-300 max-md:bg-base-100 max-md:ring-2 max-md:ring-primary/20
          md:absolute md:left-1/2 md:top-full md:mt-2 md:-translate-x-1/2 md:w-52 md:z-[125]
          shadow-lg bg-base-100 border border-base-300
          ${open ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'}
        `}
      >
        <li className="menu-title px-3 py-1 text-xs uppercase tracking-wide text-base-content/70 max-md:text-sm">
          {t('themes.menuTitle')}
        </li>
        {themes.map((th) => (
          <li key={th.value}>
            <button
              type="button"
              role="menuitem"
              className={`min-h-12 max-md:text-base max-md:py-3 ${theme === th.value ? 'active font-semibold' : ''}`}
              onPointerDown={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setOpen(false);
                menuRef.current?.blur();
                onAfterSelect?.();
                setTheme(th.value as any);
              }}
            >
              <span className="flex-1 text-left">{th.label}</span>
              {theme === th.value && <span className="badge badge-primary badge-sm shrink-0">✓</span>}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

