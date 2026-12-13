import { sendCached } from '@/server/api';
import { getMachines } from '@/server/pokeapi';

import type { NextApiRequest, NextApiResponse } from 'next';

export default function handler(req: NextApiRequest, res: NextApiResponse) {
  return sendCached(req, res, getMachines);
}
