import { useQueries } from '@tanstack/react-query';

import { getPokemonByNames, QueryKeys } from '@/utils';

import type { IPokemon } from '@/types';

// One request per Pokémon: each answer is kept by the service worker, so the
// favorites and the team are still shown offline, and adding a Pokémon to a
// list loads only that one.
export const pokemonQuery = (name: string) => ({
  queryKey: [QueryKeys.POKEMON.BY_NAMES, name],
  queryFn: async () => (await getPokemonByNames([name]))[0] ?? null,
  staleTime: Infinity,
});

// Some Pokémon by name (without their moves), in the order of the names. The
// names that do not exist are left out.
export const usePokemonByNames = (names: readonly string[]) =>
  useQueries({
    queries: names.map(pokemonQuery),
    combine: (results) => ({
      pokemon: results.flatMap((r) => (r.data ? [r.data] : [])) as IPokemon[],
      // Only the first load: a Pokémon added later does not hide the others
      isPending:
        results.some((r) => r.isPending) && results.every((r) => !r.data),
      isError: results.some((r) => r.isError),
    }),
  });
