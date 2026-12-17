import { createContext } from 'react';

export const initialThemeState = {
  theme: `dark`,
  setTheme: (() => undefined) as (theme: string) => void,
};

export const ThemeContext = createContext(initialThemeState);
