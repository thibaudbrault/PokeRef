import { badRequest, queryParam, sendCached } from '@/server/api';
import {
  siteLanguagesOnly,
  getPokedexPage,
  getResourcePage,
  slimMove,
  slimPokemon,
  type IPage,
} from '@/server/pokeapi';
import { formOptions, generationOptions } from '@/utils/dataArrays';

import type { IAbility, IItem, IMove } from '@/types';
import type { NextApiRequest, NextApiResponse } from 'next';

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
  const slim = <T, R>(page: IPage<T>, fn: (item: T) => R): IPage<R> => ({
    count: page.count,
    results: page.results.map(fn),
  });
  switch (resource) {
    case `pokemon`: {
      const generation = queryParam(req, `generation`);
      const form = queryParam(req, `form`);
      if (
        (generation &&
          !generationOptions.some((g) => g.value === generation)) ||
        (form && !formOptions.some((f) => f.value === form))
      ) {
        return badRequest(res, `Unknown generation or form`);
      }
      return sendCached(req, res, async () =>
        slim(await getPokedexPage({ limit, offset, generation, form }), (p) =>
          slimPokemon(p),
        ),
      );
    }
    case `move`:
      return sendCached(req, res, async () =>
        slim(await getResourcePage<IMove>(`move`, limit, offset), slimMove),
      );
    case `ability`:
      return sendCached(req, res, async () =>
        slim(
          await getResourcePage<IAbility>(`ability`, limit, offset),
          siteLanguagesOnly,
        ),
      );
    case `item`:
      return sendCached(req, res, async () =>
        slim(
          await getResourcePage<IItem>(`item`, limit, offset),
          siteLanguagesOnly,
        ),
      );
    default:
      return badRequest(res, `Unknown resource`);
  }
}
