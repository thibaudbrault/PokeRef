import { useQuery } from '@tanstack/react-query';

import {
  BASE_URL,
  getSingle,
  getTypeMoves,
  getTypePokemon,
  QueryKeys,
} from '@/utils';

import type { IType } from '@/types';

export const useTypeQuery = (name: string) => {
  const {
    isPending,
    isLoading,
    isError,
    error,
    data: type,
  } = useQuery({
    queryKey: [QueryKeys.TYPE.INDEX, name],
    queryFn: () => getSingle<IType>(`${BASE_URL}/type/${name}`),
    enabled: !!name,
  });

  const { data: pokemon, isLoading: pokemonIsLoading } = useQuery({
    queryKey: [QueryKeys.TYPE.POKEMON, name],
    queryFn: () => getTypePokemon(name),
    enabled: !!type,
  });

  const { data: moves } = useQuery({
    queryKey: [QueryKeys.TYPE.MOVES, name],
    queryFn: () => getTypeMoves(name),
    enabled: !!type,
  });

  return {
    type,
    pokemon,
    moves,
    // `isPending` stays true while the query is disabled (no name),
    // `isLoading` is only true while a request is in flight
    isPending,
    isLoading: isLoading || pokemonIsLoading,
    isError,
    error,
  };
};
