import { isLocale } from '@/i18n/locales';
import { badRequest, queryParam, sendCached } from '@/server/api';
import { getNames } from '@/server/names';

import type { NextApiRequest, NextApiResponse } from 'next';

// The names of every Pokémon, move, ability, item, type, location, game,
// region and stat in a language: /api/names/fr
export default function handler(req: NextApiRequest, res: NextApiResponse) {
  const lang = queryParam(req, `lang`);
  if (!lang || lang === `en` || !isLocale(lang)) {
    return badRequest(res, `Unknown language`);
  }
  return sendCached(req, res, () => getNames(lang));
}
