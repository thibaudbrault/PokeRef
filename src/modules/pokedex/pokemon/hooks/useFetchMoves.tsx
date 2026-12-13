import { useQuery } from '@tanstack/react-query';

import { QueryKeys, getPokemonMoves } from '@/utils';

export type { IMoveWithDetails } from '@/utils';

// Moves learned by a pokemon for the version and learn method chosen, with
// each move's details. The filtering and fetching is done by the API route.
export const useFetchMoves = (version: string, learn: string, name: string) => {
  const {
    isPending,
    isError,
    error,
    data: pokemonMoves,
  } = useQuery({
    queryKey: [QueryKeys.POKEMON.MOVES, version, learn, name],
    queryFn: () => getPokemonMoves(name, version, learn),
    enabled: !!version && !!learn && !!name,
  });

  return { isPending, isError, error, pokemonMoves };
};
