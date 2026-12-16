import { badRequest, isValidName, queryParam, sendCached } from '@/server/api';
import { getLearnset } from '@/server/pokeapi';

import type { NextApiRequest, NextApiResponse } from 'next';

// The names of the moves a Pokémon can learn: /api/pokemon/garchomp/learnset
export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const name = queryParam(req, `name`);
  if (!isValidName(name)) {
    return badRequest(res, `Invalid name`);
  }
  return sendCached(req, res, () => getLearnset(name));
}
