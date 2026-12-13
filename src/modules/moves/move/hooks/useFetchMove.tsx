import { useQuery } from '@tanstack/react-query';

import {
  BASE_URL,
  getMoveMachines,
  getMovePokemon,
  getSingle,
  QueryKeys,
} from '@/utils';

import type { IMove } from '@/types';

export const useFetchMove = (name: string) => {
  const {
    isPending,
    isError,
    error,
    data: move,
  } = useQuery({
    queryKey: [QueryKeys.MOVE.INDEX, name],
    queryFn: () => getSingle<IMove>(`${BASE_URL}/move/${name}`),
  });

  const { status, data: pokemon } = useQuery({
    queryKey: [QueryKeys.MOVE.POKEMON, name],
    queryFn: () => getMovePokemon(name),
    enabled: !!move,
  });

  const { data: machine } = useQuery({
    queryKey: [QueryKeys.MACHINE, name],
    queryFn: () => getMoveMachines(move as IMove),
    enabled: !!move,
  });

  return {
    move,
    isPending,
    isError,
    error,
    pokemon,
    status,
    machine,
  };
};
