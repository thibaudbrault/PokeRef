import { isLocale } from '@/i18n/locales';
import { generations, LAST_POKEMON } from '@/utils/games';
import { BASE_URL, Limit } from '@/utils/urls';

import type {
  IAbility,
  IMachine,
  IMove,
  IPokemon,
  IPokemonMove,
  IType,
} from '@/types';

// Server-side access to PokeAPI.
// The pages used to fetch hundreds of resources from the browser (one request
// per Pokémon of a type, per move of a Pokémon...). These helpers do that fan-out
// once on the server, drop the fields the UI never reads and let the CDN cache
// the result (see `sendCached`).

const CONCURRENCY = 16;

export class NotFoundError extends Error {
  constructor(url: string) {
    super(`Resource not found: ${url}`);
    this.name = `NotFoundError`;
  }
}

export const fetchJson = async <T>(url: string): Promise<T> => {
  const res = await fetch(url, { headers: { Accept: `application/json` } });
  if (res.status === 404) {
    throw new NotFoundError(url);
  }
  if (!res.ok) {
    throw new Error(`Request to ${url} failed with status ${res.status}`);
  }
  return (await res.json()) as T;
};

// Promise.all with a cap on the number of requests in flight, so a large
// fan-out (e.g. every Pokémon able to learn Tackle) does not hammer PokeAPI
export const mapWithConcurrency = async <T, R>(
  items: readonly T[],
  fn: (item: T, index: number) => Promise<R>,
  limit = CONCURRENCY,
): Promise<R[]> => {
  const results = new Array<R>(items.length);
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const index = next++;
      results[index] = await fn(items[index], index);
    }
  };
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, worker),
  );
  return results;
};

export const fetchAll = <T>(urls: readonly string[]) =>
  mapWithConcurrency(urls, (url) => fetchJson<T>(url));

// ----- Slimming -----
// Only what the lists display is sent to the browser. The heavy arrays are
// emptied rather than removed so the objects keep the shape the components
// are typed against.

type Localized = { language: { name: string } };

// The UI only displays the texts in the languages of the site: drop the other
// languages from the top-level arrays of localized entries (names,
// flavor_text_entries...)
export const siteLanguagesOnly = <T extends object>(resource: T): T =>
  Object.fromEntries(
    Object.entries(resource).map(([key, value]) => [
      key,
      Array.isArray(value) &&
      value.length > 0 &&
      (value[0] as Partial<Localized>)?.language?.name !== undefined
        ? (value as Localized[]).filter((v) => isLocale(v.language.name))
        : value,
    ]),
  ) as T;

// The sprites shown by the Pokédex grid and the tables
const slimSprites = (sprites: IPokemon[`sprites`]) => {
  const v = sprites.versions;
  return {
    front_default: sprites.front_default,
    front_shiny: sprites.front_shiny,
    versions: {
      'generation-i': { 'red-blue': v?.[`generation-i`]?.[`red-blue`] },
      'generation-ii': { crystal: v?.[`generation-ii`]?.crystal },
      'generation-iii': { emerald: v?.[`generation-iii`]?.emerald },
      'generation-iv': { platinum: v?.[`generation-iv`]?.platinum },
      'generation-v': { 'black-white': v?.[`generation-v`]?.[`black-white`] },
    },
  } as unknown as IPokemon[`sprites`];
};

export const slimPokemon = (pokemon: IPokemon, keepMove?: string) =>
  ({
    id: pokemon.id,
    name: pokemon.name,
    order: pokemon.order,
    is_default: pokemon.is_default,
    height: pokemon.height,
    weight: pokemon.weight,
    base_experience: pokemon.base_experience,
    species: pokemon.species,
    forms: pokemon.forms,
    types: pokemon.types,
    past_types: pokemon.past_types,
    abilities: pokemon.abilities,
    stats: pokemon.stats,
    sprites: slimSprites(pokemon.sprites),
    // The move page only needs how each Pokémon learns that move
    moves: keepMove
      ? pokemon.moves.filter((m) => m.move.name === keepMove)
      : [],
    game_indices: [],
    held_items: [],
    location_area_encounters: ``,
  }) satisfies IPokemon;

export const slimMove = (move: IMove): IMove => ({
  ...siteLanguagesOnly(move),
  learned_by_pokemon: [],
});

// ----- Fan-out helpers used by the API routes -----

// Every machine (TM / HM / TR) of every game, with only what the machines
// page displays
// PokeAPI has no list of the machines of a game: every machine (thousands) has
// to be fetched. That is done once per server instance and day.
let allMachines: { promise: Promise<IMachine[]>; time: number } | null = null;

const fetchAllMachines = async () => {
  const list = await fetchJson<{ results: { url: string }[] }>(
    `${BASE_URL}/machine?limit=${Limit.ALL}`,
  );
  const machines = await fetchAll<IMachine>(list.results.map((r) => r.url));
  return machines.map(({ id, item, move, version_group }) => ({
    id,
    item: { name: item.name, url: `` },
    move: { name: move.name, url: `` },
    version_group: { name: version_group.name, url: `` },
  })) satisfies IMachine[];
};

// The machines (TM / HM / TR) of a version group, with only what the machines
// page displays
export const getMachines = async (versionGroup: string) => {
  if (!allMachines || Date.now() - allMachines.time > 24 * 60 * 60 * 1000) {
    const promise = fetchAllMachines();
    allMachines = { promise, time: Date.now() };
    // A failure must not be cached
    promise.catch(() => {
      allMachines = null;
    });
  }
  return (await allMachines.promise).filter(
    (m) => m.version_group.name === versionGroup,
  );
};

const listUrl = (resource: string, limit: number, offset: number) =>
  `${BASE_URL}/${resource}?limit=${limit}&offset=${offset}`;

export interface IPage<T> {
  // The number of results of the whole list
  count: number;
  results: T[];
}

export const getResourcePage = async <T>(
  resource: `pokemon` | `move` | `item` | `ability`,
  limit: number,
  offset: number,
): Promise<IPage<T>> => {
  const page = await fetchJson<{ count: number; results: { url: string }[] }>(
    listUrl(resource, limit, offset),
  );
  return {
    count: page.count,
    results: await fetchAll<T>(page.results.map((r) => r.url)),
  };
};

// The Pokédex: the Pokémon of a generation, the alternative forms of a kind
// (Mega, Alola...) or a page of the National Pokédex
export const getPokedexPage = async ({
  limit,
  offset,
  generation,
  form,
}: {
  limit: number;
  offset: number;
  generation?: string;
  form?: string;
}): Promise<IPage<IPokemon>> => {
  if (generation) {
    const gen = generations.find((g) => g.value === generation);
    if (!gen) {
      throw new NotFoundError(generation);
    }
    const count = gen.lastPokemon - gen.firstPokemon + 1;
    const page = await getResourcePage<IPokemon>(
      `pokemon`,
      count,
      gen.firstPokemon - 1,
    );
    return { count, results: page.results };
  }
  if (form) {
    // The forms are matched by name: their ids change when PokeAPI adds new
    // ones, their names do not
    const index = await fetchJson<{ results: { name: string; url: string }[] }>(
      listUrl(`pokemon`, 100000, 0),
    );
    const urls = index.results
      .filter((p) => p.name.split(`-`).slice(1).includes(form))
      .map((p) => p.url);
    return { count: urls.length, results: await fetchAll<IPokemon>(urls) };
  }
  // Only the species are paginated: the forms have their own filter
  const pageLimit = Math.min(limit, LAST_POKEMON - offset);
  if (pageLimit <= 0) {
    return { count: LAST_POKEMON, results: [] };
  }
  const page = await getResourcePage<IPokemon>(`pokemon`, pageLimit, offset);
  return { count: LAST_POKEMON, results: page.results };
};

export const getTypePokemon = async (name: string) => {
  const type = await fetchJson<IType>(`${BASE_URL}/type/${name}`);
  const pokemon = await fetchAll<IPokemon>(
    type.pokemon.map((p) => p.pokemon.url),
  );
  return pokemon.map((p) => slimPokemon(p));
};

export const getTypeMoves = async (name: string) => {
  const type = await fetchJson<IType>(`${BASE_URL}/type/${name}`);
  const moves = await fetchAll<IMove>(type.moves.map((m) => m.url));
  return moves.map(slimMove);
};

export const getMovePokemon = async (name: string) => {
  const move = await fetchJson<IMove>(`${BASE_URL}/move/${name}`);
  const pokemon = await fetchAll<IPokemon>(
    move.learned_by_pokemon.map((p) => p.url),
  );
  return pokemon.map((p) => slimPokemon(p, move.name));
};

export const getAbilityPokemon = async (name: string) => {
  const ability = await fetchJson<IAbility>(`${BASE_URL}/ability/${name}`);
  const pokemon = await fetchAll<IPokemon>(
    ability.pokemon.map((p) => p.pokemon.url),
  );
  return pokemon.map((p) => slimPokemon(p));
};

// Moves a Pokémon learns in a version group with a given learn method
const filterPokemonMoves = (
  pokemon: IPokemon,
  version: string,
  learn: string,
): IPokemonMove[] =>
  pokemon.moves
    .map((m) => ({
      ...m,
      version_group_details: m.version_group_details.filter(
        (mv) =>
          mv.version_group.name === version &&
          mv.move_learn_method.name === learn,
      ),
    }))
    .filter((m) => m.version_group_details.length);

export const getPokemonMoves = async (
  name: string,
  version: string,
  learn: string,
) => {
  const pokemon = await fetchJson<IPokemon>(`${BASE_URL}/pokemon/${name}`);
  const moves = filterPokemonMoves(pokemon, version, learn);
  const details = await fetchAll<IMove>(moves.map((m) => m.move.url));
  return moves.map((m, i) => ({ ...m, details: slimMove(details[i]) }));
};

export const getPokemonMachines = async (name: string, version: string) => {
  const pokemon = await fetchJson<IPokemon>(`${BASE_URL}/pokemon/${name}`);
  const moves = filterPokemonMoves(pokemon, version, `machine`);
  const details = await fetchAll<IMove>(moves.map((m) => m.move.url));
  const machineUrls = details
    .filter((m) => m.machines.length)
    .flatMap((m) =>
      m.machines
        .filter((ma) => ma.version_group.name === version)
        .map((ma) => ma.machine.url),
    );
  return fetchAll<IMachine>(machineUrls);
};

// Some Pokémon by name (favorites, comparator, team), in the order asked.
// The names that do not exist are left out.
export const MAX_POKEMON = 50;

export const getPokemonByNames = async (names: readonly string[]) => {
  const pokemon = await mapWithConcurrency(names, (name) =>
    fetchJson<IPokemon>(`${BASE_URL}/pokemon/${name}`).catch((error) => {
      if (error instanceof NotFoundError) {
        return null;
      }
      throw error;
    }),
  );
  return pokemon.flatMap((p) => (p ? [slimPokemon(p)] : []));
};

// Every move a Pokémon can learn, in any game: the names only, sorted
export const getLearnset = async (name: string) => {
  const pokemon = await fetchJson<IPokemon>(`${BASE_URL}/pokemon/${name}`);
  return [...new Set(pokemon.moves.map((m) => m.move.name))].sort();
};
