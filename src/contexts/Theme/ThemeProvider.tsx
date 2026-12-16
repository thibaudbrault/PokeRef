import {
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from 'react';

import { ThemeContext, initialThemeState } from './ThemeContext';
import { THEME_STORAGE_KEY, THEMES } from './themeScript';

type Props = {
  children: ReactNode;
};

const CHANGE_EVENT = `pokeref-theme-change`;
const SYSTEM_LIGHT = `(prefers-color-scheme: light)`;

// The theme is read with useSyncExternalStore: the saved one, or else the one
// of the system. Other tabs and changes of the system setting follow along.
const subscribe = (onChange: () => void) => {
  const system = window.matchMedia(SYSTEM_LIGHT);
  window.addEventListener(`storage`, onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  system.addEventListener(`change`, onChange);
  return () => {
    window.removeEventListener(`storage`, onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
    system.removeEventListener(`change`, onChange);
  };
};

const getSnapshot = () => {
  const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
  if (saved && (THEMES as readonly string[]).includes(saved)) {
    return saved;
  }
  return window.matchMedia(SYSTEM_LIGHT).matches ? `light` : `dark`;
};

const getServerSnapshot = () => initialThemeState.theme;

export const ThemeProvider = ({ children }: Props) => {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  // The theme class is on <html> (set before the first paint by themeScript)
  useEffect(() => {
    const root = document.documentElement;
    for (const name of THEMES) {
      root.classList.toggle(`${name}-theme`, name === theme);
    }
  }, [theme]);

  const setTheme = useCallback((newTheme: string) => {
    window.localStorage.setItem(THEME_STORAGE_KEY, newTheme);
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }, []);

  const value = useMemo(() => ({ theme, setTheme }), [theme, setTheme]);

  return <ThemeContext value={value}>{children}</ThemeContext>;
};
