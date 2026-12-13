import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';

export const THEME_IDS = ['default', 'christmas-dark', 'christmas-light'] as const;

export type ThemeId = (typeof THEME_IDS)[number];

const THEME_KEY = 'jeopardy:v1:theme';

function isThemeId(value: unknown): value is ThemeId {
  return typeof value === 'string' && (THEME_IDS as readonly string[]).includes(value);
}

function getStorage(): Storage | null {
  try {
    const candidate: Storage | undefined = globalThis.localStorage;
    if (!candidate || typeof candidate.getItem !== 'function') return null;
    return candidate;
  } catch {
    return null;
  }
}

/**
 * Im Dezember (bis einschließlich 31.12.) startet die Anwendung standardmäßig im
 * hellen Weihnachtstheme; danach wieder im regulären Standardtheme.
 */
export function defaultThemeForDate(now: Date = new Date()): ThemeId {
  return now.getMonth() === 11 ? 'christmas-light' : 'default';
}

export function loadTheme(storage: Storage | null = getStorage(), now: Date = new Date()): ThemeId {
  try {
    const raw = storage?.getItem(THEME_KEY);
    return isThemeId(raw) ? raw : defaultThemeForDate(now);
  } catch {
    return defaultThemeForDate(now);
  }
}

export function saveTheme(theme: ThemeId, storage: Storage | null = getStorage()): void {
  try {
    storage?.setItem(THEME_KEY, theme);
  } catch {
    // Speicher gesperrt – das gewählte Theme gilt für die laufende Sitzung weiter.
  }
}

export function applyThemeToDocument(theme: ThemeId): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (theme === 'default') {
    root.removeAttribute('data-theme');
  } else {
    root.setAttribute('data-theme', theme);
  }

  const scheme = theme === 'christmas-light' ? 'light' : 'dark';
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) {
    meta.setAttribute('content', scheme);
  }
}

interface ThemeContextValue {
  theme: ThemeId;
  setTheme: (theme: ThemeId) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: 'default',
  setTheme: () => {},
});

export interface ThemeProviderProps {
  children: ReactNode;
  initialTheme?: ThemeId;
}

export function ThemeProvider({ children, initialTheme }: ThemeProviderProps) {
  const [theme, setThemeState] = useState<ThemeId>(() => {
    const resolved = initialTheme ?? loadTheme();
    applyThemeToDocument(resolved);
    return resolved;
  });

  useEffect(() => {
    applyThemeToDocument(theme);
  }, [theme]);

  const setTheme = useCallback((next: ThemeId) => {
    applyThemeToDocument(next);
    setThemeState(next);
    saveTheme(next);
  }, []);

  const value = useMemo(() => ({ theme, setTheme }), [theme, setTheme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}
