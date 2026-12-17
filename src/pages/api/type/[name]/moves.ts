import { badRequest, isValidName, queryParam, sendCached } from '@/server/api';
import { getTypeMoves } from '@/server/pokeapi';

import type { NextApiRequest, NextApiResponse } from 'next';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const name = queryParam(req, `name`);
  if (!isValidName(name)) {
    return badRequest(res, `Invalid name`);
  }
  return sendCached(req, res, () => getTypeMoves(name));
}
