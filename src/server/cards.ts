import { removeLongName } from '@/utils/typography';

import type { ICard } from '@/types';

// The PokémonTCG API key must stay on the server: it is read from the
// NEXT_POKEMONTCG_API_KEY environment variable (never exposed to the browser).
// The API also works without a key, with a lower rate limit.
export const fetchCards = async (name: string) => {
  const params = new URLSearchParams({
    q: `name:${removeLongName(name)}`,
    orderBy: `set.releaseDate`,
  });
  const apiKey = process.env.NEXT_POKEMONTCG_API_KEY;
  const res = await fetch(`https://api.pokemontcg.io/v2/cards?${params}`, {
    headers: apiKey ? { 'X-Api-Key': apiKey } : {},
  });
  if (!res.ok) {
    throw new Error(`PokémonTCG request failed with status ${res.status}`);
  }
  const body = (await res.json()) as { data: ICard[] };
  return body.data;
};
