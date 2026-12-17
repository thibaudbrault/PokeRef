import { badRequest, queryParam, sendCached } from '@/server/api';
import { getMachines } from '@/server/pokeapi';
import { allGames } from '@/utils/games';

import type { NextApiRequest, NextApiResponse } from 'next';

// The machines of a version group: /api/machines?version=red-blue
export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const version = queryParam(req, `version`);
  if (!version || !allGames.some((g) => g.versionGroup === version)) {
    return badRequest(res, `Unknown version`);
  }
  return sendCached(req, res, () => getMachines(version));
}
