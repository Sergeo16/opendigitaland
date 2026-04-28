export const THEMES = [
  'dark',
  'retro',
  'cyberpunk',
  'valentine',
  'coffee',
  'business',
] as const;

export type Theme = (typeof THEMES)[number];

export function isValidTheme(theme: string): theme is Theme {
  return THEMES.includes(theme as Theme);
}

export function getDefaultTheme(): Theme {
  return 'dark';
}

