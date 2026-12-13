import { badRequest, isValidName, queryParam, sendCached } from '@/server/api';
import { getPokemonMachines } from '@/server/pokeapi';

import type { NextApiRequest, NextApiResponse } from 'next';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const name = queryParam(req, `name`);
  const version = queryParam(req, `version`);
  if (!isValidName(name) || !isValidName(version)) {
    return badRequest(res, `Invalid name or version`);
  }
  return sendCached(req, res, () => getPokemonMachines(name, version));
}
