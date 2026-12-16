import axios from 'axios';

import { BASE_URL, Limit } from '@/utils/urls';

import type { CompetitiveFormat } from './competitive';
import type {
  IChainLink,
  ICard,
  IEvolutionChain,
  IMachine,
  IMove,
  IMoveTarget,
  IPokemon,
  IPokemonForm,
  IPokemonMove,
  IType,
} from '@/types';

// These functions are used as React Query `queryFn`s. They let errors propagate
// so React Query can set `isError`/`error` (and the error toasts are shown).

export interface IMoveWithDetails extends IPokemonMove {
  details: IMove;
}

const get = async <T>(url: string): Promise<T> =>
  (await axios.get<T>(url)).data;

// Fetch all pokemon names and endpoints
export const getPokedexResults = async () => {
  const data = await get<{ results: { name: string; url: string }[] }>(
    `${BASE_URL}/pokemon?limit=${Limit.ALL}`,
  );
  return data.results;
};

export const getMultiple = async <T = any>(url: string): Promise<T[]> => {
  const data = await get<{ results: { url: string }[] }>(url);
  return Promise.all(data.results.map((res) => get<T>(res.url)));
};

export const getSingle = <T = any>(url: string): Promise<T> => get<T>(url);

const getAll = <T>(urls: string[]) =>
  Promise.all(urls.map((url) => get<T>(url)));

// Fetch pokemon's types
export const getPokemonTypes = (pokemon: IPokemon) =>
  getAll<IType>(pokemon.types.map((t) => t.type.url));

// Fetch pokemon's forms
export const getPokemonForms = (pokemon: IPokemon) =>
  getAll<IPokemonForm>(pokemon.forms.map((p) => p.url));

// Fetch move's machines array
export const getMoveMachines = (move: IMove) =>
  getAll<IMachine>(move.machines.map((m) => m.machine.url));

// The description of the target of a move (`selected-pokemon`), without the
// list of the moves that have it (most of the resource)
export const moveTargetDescription = (target: IMoveTarget) => ({
  name: target.name,
  descriptions: target.descriptions,
});

export const getMoveTarget = async (url: string) =>
  moveTargetDescription(await get<IMoveTarget>(url));

// Fetch every species of an evolution chain, whatever the number of branches
// and stages (e.g. Eevee, Wurmple or Tyrogue)
export const getAllEvo = (evolution: IEvolutionChain) => {
  const urls: string[] = [];
  const visit = (link: IChainLink) => {
    urls.push(link.species.url);
    link.evolves_to.forEach(visit);
  };
  visit(evolution.chain);
  return getAll<IPokemon>(urls);
};

// ----- Requests done through PokéRef's own API routes -----
// The fan-out over PokeAPI is done (and cached) on the server, see src/server

export interface IPage<T> {
  // The number of results of the whole list
  count: number;
  results: T[];
}

export const getList = <T>(
  resource: `pokemon` | `move` | `item` | `ability`,
  limit: number,
  offset: number,
  filters: Record<string, string | undefined> = {},
) => {
  const params = new URLSearchParams({
    limit: String(limit),
    offset: String(offset),
  });
  Object.entries(filters).forEach(([key, value]) => {
    if (value) {
      params.set(key, value);
    }
  });
  return get<IPage<T>>(`/api/list/${resource}?${params}`);
};

// Fetch type's pokemon
export const getTypePokemon = (name: string) =>
  get<IPokemon[]>(`/api/type/${name}/pokemon`);

// Fetch type's moves
export const getTypeMoves = (name: string) =>
  get<IMove[]>(`/api/type/${name}/moves`);

// Fetch move's pokemon array
export const getMovePokemon = (name: string) =>
  get<IPokemon[]>(`/api/move/${name}/pokemon`);

// Fetch ability's pokemon
export const getAbilityPokemon = (name: string) =>
  get<IPokemon[]>(`/api/ability/${name}/pokemon`);

// Fetch the moves a pokemon learns in a version with a learn method
export const getPokemonMoves = (name: string, version: string, learn: string) =>
  get<IMoveWithDetails[]>(
    `/api/pokemon/${name}/moves?version=${version}&learn=${learn}`,
  );

// Fetch the machines a pokemon can use in a version
export const getPokemonMachines = (name: string, version: string) =>
  get<IMachine[]>(`/api/pokemon/${name}/machines?version=${version}`);

// Fetch every machine of every game
export const getMachines = (version: string) =>
  get<IMachine[]>(`/api/machines?version=${encodeURIComponent(version)}`);

// Fetch a pokemon's cards
export const getCards = (name: string) => get<ICard[]>(`/api/cards/${name}`);

// Some Pokémon by name, without their moves
export const getPokemonByNames = (names: readonly string[]) =>
  get<IPokemon[]>(`/api/pokemon?names=${names.join(`,`)}`);

// The names of every move a Pokémon can learn
export const getLearnset = (name: string) =>
  get<string[]>(`/api/pokemon/${name}/learnset`);

// The Smogon analyses and sets of a Pokémon in a generation (`gen9`): static
// files written at build time (scripts/build-smogon.mts). A Pokémon without
// any analysis has no file.
export const getCompetitive = async (name: string, generation: string) => {
  try {
    return await get<CompetitiveFormat[]>(
      `/data/competitive/${generation}/${name}.json`,
    );
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 404) {
      return [];
    }
    throw error;
  }
};
