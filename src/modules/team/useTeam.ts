import { useEffect, useRef } from 'react';

import { useRouter } from 'next/router';

import { readStoredList, useStoredList, useUrlList } from '@/hooks';

import {
  formatMember,
  isTeamEntry,
  parseMember,
  type TeamMember,
} from './members';

export const TEAM_SIZE = 6;

const TEAM_KEY = `team`;

const isName = (value: unknown): value is string =>
  typeof value === `string` && /^[a-z0-9-]{1,100}$/.test(value);

// One member per Pokémon
const uniqueMembers = (entries: readonly string[]) =>
  entries
    .filter(isTeamEntry)
    .map(parseMember)
    .filter((m, i, all) => all.findIndex((n) => n.name === m.name) === i)
    .slice(0, TEAM_SIZE);

// The team is in the URL (?pokemon=garchomp.earthquake,eevee) so it can be
// shared, and saved in the browser so it is still there on the next visit.
// ?add=pikachu (the link on the Pokémon pages) adds a Pokémon to the saved
// team.
export const useTeam = () => {
  const router = useRouter();
  const [entries, setEntries] = useUrlList(`pokemon`, TEAM_SIZE, isTeamEntry);
  const team = uniqueMembers(entries);
  const setTeam = (next: readonly TeamMember[]) =>
    setEntries(next.map(formatMember));
  const [, setSaved] = useStoredList(TEAM_KEY);
  const readyRef = useRef(false);
  const key = team.map(formatMember).join(`,`);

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
    let next = key ? key.split(`,`) : readStoredList(TEAM_KEY);
    next = uniqueMembers(next).map(formatMember);
    if (
      isName(add) &&
      !next.some((entry) => parseMember(entry).name === add) &&
      next.length < TEAM_SIZE
    ) {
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
  }, [router, key, setSaved]);

  return [team, setTeam] as const;
};
