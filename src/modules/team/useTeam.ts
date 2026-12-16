import { useEffect, useRef } from 'react';

import { useRouter } from 'next/router';

import { readStoredList, useStoredList, useUrlList } from '@/hooks';

export const TEAM_SIZE = 6;

const TEAM_KEY = `team`;

const isName = (value: unknown): value is string =>
  typeof value === `string` && /^[a-z0-9-]{1,100}$/.test(value);

// The team is in the URL (?pokemon=pikachu,eevee) so it can be shared, and
// saved in the browser so it is still there on the next visit. ?add=pikachu
// (the link on the Pokémon pages) adds a Pokémon to the saved team.
export const useTeam = () => {
  const router = useRouter();
  const [team, setTeam] = useUrlList(`pokemon`, TEAM_SIZE);
  const [, setSaved] = useStoredList(TEAM_KEY);
  const readyRef = useRef(false);
  const key = team.join(`,`);

  // Declared first: on the first render it must run before the team is
  // restored, and not overwrite the saved team with an empty one
  useEffect(() => {
    if (readyRef.current) {
      setSaved(key ? key.split(`,`) : []);
    }
  }, [key, setSaved]);

  useEffect(() => {
    if (!router.isReady || readyRef.current) {
      return;
    }
    readyRef.current = true;
    const add = router.query.add;
    // Read from the storage itself: while the page hydrates, the saved list
    // of the hook is still the empty one of the server
    let next = team.length > 0 ? team : readStoredList(TEAM_KEY);
    if (isName(add) && !next.includes(add) && next.length < TEAM_SIZE) {
      next = [...next, add];
    }
    // The team of the URL is saved at once: the effect above ran before this
    // one, while the team was not ready yet
    setSaved(next);
    if (add !== undefined || next.join(`,`) !== key) {
      router.replace(
        {
          pathname: router.pathname,
          query: next.length > 0 ? { pokemon: next.join(`,`) } : {},
        },
        undefined,
        { shallow: true, scroll: false },
      );
    }
  }, [router, team, key, setSaved]);

  return [team, setTeam] as const;
};
