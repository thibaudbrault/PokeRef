import { badRequest, isValidName, queryParam, sendCached } from '@/server/api';
import { getPokemonByNames, MAX_POKEMON } from '@/server/pokeapi';

import type { NextApiRequest, NextApiResponse } from 'next';

// Some Pokémon, without their moves: /api/pokemon?names=pikachu,eevee
export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const names = [
    ...new Set((queryParam(req, `names`) ?? ``).split(`,`).filter(Boolean)),
  ];
  if (
    names.length === 0 ||
    names.length > MAX_POKEMON ||
    !names.every(isValidName)
  ) {
    return badRequest(res, `Invalid names`);
  }
  return sendCached(req, res, () => getPokemonByNames(names));
}
