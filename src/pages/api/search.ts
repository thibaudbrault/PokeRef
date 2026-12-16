import { sendCached } from '@/server/api';
import { fetchJson } from '@/server/pokeapi';
import { isTypeName } from '@/utils/typeChart';
import { BASE_URL, Limit } from '@/utils/urls';

import type { NextApiRequest, NextApiResponse } from 'next';

// The resources the global search looks into, and the pages they lead to
const resources = [
  `pokemon`,
  `move`,
  `ability`,
  `type`,
  `item`,
  `location`,
] as const;

export type SearchResource = (typeof resources)[number];
export type SearchIndex = Record<SearchResource, string[]>;

// The names of every Pokémon, move, ability, type, item and location: a small
// index (one request per resource) that the browser searches in
export default function handler(req: NextApiRequest, res: NextApiResponse) {
  return sendCached(req, res, async () => {
    const lists = await Promise.all(
      resources.map((resource) =>
        fetchJson<{ results: { name: string }[] }>(
          `${BASE_URL}/${resource}?limit=${Limit.ALL}`,
        ),
      ),
    );
    return Object.fromEntries(
      resources.map((resource, i) => [
        resource,
        lists[i].results
          .map((r) => r.name)
          // PokeAPI also lists types without a page (Shadow, unknown...)
          .filter((name) => resource !== `type` || isTypeName(name)),
      ]),
    ) as SearchIndex;
  });
}
