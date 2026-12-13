import { badRequest, queryParam, sendCached } from '@/server/api';
import {
  englishOnly,
  getResourcePage,
  slimMove,
  slimPokemon,
} from '@/server/pokeapi';

import type { IAbility, IItem, IMove, IPokemon } from '@/types';
import type { NextApiRequest, NextApiResponse } from 'next';

// The largest Pokédex filter (Generation V) needs 156 Pokémon at once
const MAX_LIMIT = 200;

// Paginated lists for the Pokédex, moves, abilities and items pages
export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const resource = queryParam(req, `resource`);
  const limit = Number(queryParam(req, `limit`) ?? 50);
  const offset = Number(queryParam(req, `offset`) ?? 0);
  if (
    !Number.isInteger(limit) ||
    !Number.isInteger(offset) ||
    limit < 1 ||
    limit > MAX_LIMIT ||
    offset < 0
  ) {
    return badRequest(res, `Invalid limit or offset`);
  }
  switch (resource) {
    case `pokemon`:
      return sendCached(req, res, async () =>
        (await getResourcePage<IPokemon>(`pokemon`, limit, offset)).map((p) =>
          slimPokemon(p),
        ),
      );
    case `move`:
      return sendCached(req, res, async () =>
        (await getResourcePage<IMove>(`move`, limit, offset)).map(slimMove),
      );
    case `ability`:
      return sendCached(req, res, async () =>
        (await getResourcePage<IAbility>(`ability`, limit, offset)).map(
          englishOnly,
        ),
      );
    case `item`:
      return sendCached(req, res, async () =>
        (await getResourcePage<IItem>(`item`, limit, offset)).map(englishOnly),
      );
    default:
      return badRequest(res, `Unknown resource`);
  }
}
