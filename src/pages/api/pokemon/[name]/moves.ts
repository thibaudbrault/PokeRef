import { badRequest, isValidName, queryParam, sendCached } from '@/server/api';
import { getPokemonMoves } from '@/server/pokeapi';

import type { NextApiRequest, NextApiResponse } from 'next';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const name = queryParam(req, `name`);
  const version = queryParam(req, `version`);
  const learn = queryParam(req, `learn`);
  if (!isValidName(name) || !isValidName(version) || !isValidName(learn)) {
    return badRequest(res, `Invalid name, version or learn method`);
  }
  return sendCached(req, res, () => getPokemonMoves(name, version, learn));
}
