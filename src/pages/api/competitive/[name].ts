import { badRequest, isValidName, queryParam, sendCached } from '@/server/api';
import { getCompetitive } from '@/server/smogon';

import type { NextApiRequest, NextApiResponse } from 'next';

// The Smogon analyses and sets of a Pokémon in a generation:
// /api/competitive/pikachu?generation=gen9
export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const name = queryParam(req, `name`);
  const generation = queryParam(req, `generation`);
  if (!isValidName(name) || !generation || !/^gen[1-9]$/.test(generation)) {
    return badRequest(res, `Invalid name or generation`);
  }
  return sendCached(req, res, () => getCompetitive(name, generation));
}
