import { useCallback, useSyncExternalStore } from 'react';

// A list of names saved in the browser (localStorage), shared by every
// component that reads it and kept in sync between tabs
const EVENT = `pokeref-storage`;

const subscribe = (onChange: () => void) => {
  window.addEventListener(`storage`, onChange);
  window.addEventListener(EVENT, onChange);
  return () => {
    window.removeEventListener(`storage`, onChange);
    window.removeEventListener(EVENT, onChange);
  };
};

const read = (key: string) => {
  try {
    return localStorage.getItem(key) ?? `[]`;
  } catch {
    return `[]`;
  }
};

// The parsed lists, so a snapshot stays the same object while its text does
// not change (useSyncExternalStore compares the snapshots)
const parsed = new Map<string, { text: string; list: string[] }>();
const EMPTY: string[] = [];

const listOf = (key: string) => {
  const text = read(key);
  const hit = parsed.get(key);
  if (hit?.text === text) {
    return hit.list;
  }
  let list: string[];
  try {
    const value: unknown = JSON.parse(text);
    list = Array.isArray(value)
      ? value.filter((v): v is string => typeof v === `string`)
      : [];
  } catch {
    list = [];
  }
  parsed.set(key, { text, list });
  return list;
};

// The saved list, read at once (outside of a render)
export const readStoredList = (key: string) => listOf(key);

export const useStoredList = (key: string) => {
  const list = useSyncExternalStore(
    subscribe,
    () => listOf(key),
    // Nothing is saved on the server: the list appears after hydration
    () => EMPTY,
  );

  const setList = useCallback(
    (next: string[]) => {
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        // Storage full or disabled: the change is lost on reload
      }
      window.dispatchEvent(new Event(EVENT));
    },
    [key],
  );

  return [list, setList] as const;
};

const FAVORITES_KEY = `favorites`;

// The favorite Pokémon, most recently added first
export const useFavorites = () => {
  const [favorites, setFavorites] = useStoredList(FAVORITES_KEY);
  const isFavorite = useCallback(
    (name: string) => favorites.includes(name),
    [favorites],
  );
  const toggleFavorite = useCallback(
    (name: string) =>
      setFavorites(
        favorites.includes(name)
          ? favorites.filter((f) => f !== name)
          : [name, ...favorites],
      ),
    [favorites, setFavorites],
  );
  return { favorites, isFavorite, toggleFavorite };
};
