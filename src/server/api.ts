import { NotFoundError } from './pokeapi';

import type { NextApiRequest, NextApiResponse } from 'next';

// PokeAPI data almost never changes: let the CDN keep responses for a day and
// serve a stale copy for a week while it refreshes in the background
const CACHE_CONTROL = `public, s-maxage=86400, stale-while-revalidate=604800`;

// Small per-instance cache so warm serverless instances skip the fan-out
const MAX_ENTRIES = 200;
const memory = new Map<string, Promise<unknown>>();

const remember = <T>(key: string, load: () => Promise<T>): Promise<T> => {
  const hit = memory.get(key);
  if (hit) {
    // Refresh the entry's position so the least recently used one is evicted
    memory.delete(key);
    memory.set(key, hit);
    return hit as Promise<T>;
  }
  const promise = load();
  memory.set(key, promise);
  // Failed requests must not stay cached
  promise.catch(() => memory.delete(key));
  if (memory.size > MAX_ENTRIES) {
    memory.delete(memory.keys().next().value as string);
  }
  return promise;
};

export const queryParam = (req: NextApiRequest, key: string) => {
  const value = req.query[key];
  return Array.isArray(value) ? value[0] : value;
};

// Names in PokeAPI URLs are lowercase letters, digits and dashes
export const isValidName = (value: unknown): value is string =>
  typeof value === `string` && /^[a-z0-9-]{1,100}$/.test(value);

export const sendCached = async <T>(
  req: NextApiRequest,
  res: NextApiResponse,
  load: () => Promise<T>,
) => {
  if (req.method !== `GET` && req.method !== `HEAD`) {
    res.setHeader(`Allow`, `GET, HEAD`);
    return res.status(405).json({ message: `Method not allowed` });
  }
  try {
    const data = await remember(req.url ?? ``, load);
    res.setHeader(`Cache-Control`, CACHE_CONTROL);
    return res.status(200).json(data);
  } catch (error) {
    if (error instanceof NotFoundError) {
      return res.status(404).json({ message: `Not found` });
    }
    console.error(error);
    return res.status(502).json({ message: `Upstream request failed` });
  }
};

export const badRequest = (res: NextApiResponse, message: string) =>
  res.status(400).json({ message });
