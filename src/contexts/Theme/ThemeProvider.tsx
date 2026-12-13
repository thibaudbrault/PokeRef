import {
  type ReactNode,
  useCallback,
  useMemo,
  useSyncExternalStore,
} from 'react';

import { ThemeContext, initialThemeState } from './ThemeContext';

type Props = {
  children: ReactNode;
};

const STORAGE_KEY = `globalTheme`;
const CHANGE_EVENT = `pokeref-theme-change`;

// The theme is stored in localStorage and read with useSyncExternalStore: the
// server and the first client render use the default theme, then React
// switches to the saved one without an extra effect. Other tabs follow along
// through the storage event.
const subscribe = (onChange: () => void) => {
  window.addEventListener(`storage`, onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener(`storage`, onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
};

const getSnapshot = () =>
  window.localStorage.getItem(STORAGE_KEY) || initialThemeState.theme;

const getServerSnapshot = () => initialThemeState.theme;

export const ThemeProvider = ({ children }: Props) => {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setTheme = useCallback((newTheme: string) => {
    window.localStorage.setItem(STORAGE_KEY, newTheme);
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }, []);

  const value = useMemo(() => ({ theme, setTheme }), [theme, setTheme]);

  return (
    <ThemeContext value={value}>
      <div className={`${theme}-theme`}>{children}</div>
    </ThemeContext>
  );
};
