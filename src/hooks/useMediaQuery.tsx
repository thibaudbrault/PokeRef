import { useCallback, useSyncExternalStore } from 'react';

// True when the viewport is at most `width` pixels wide. On the server (and
// during hydration) the desktop layout is assumed.
export function useMediaQuery(width: number) {
  const query = `(max-width: ${width}px)`;

  const subscribe = useCallback(
    (onChange: () => void) => {
      const media = window.matchMedia(query);
      media.addEventListener(`change`, onChange);
      return () => media.removeEventListener(`change`, onChange);
    },
    [query],
  );

  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}
