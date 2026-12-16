import { useState } from 'react';

import { keepPreviousData, useQueries, useQuery } from '@tanstack/react-query';

import { IMove, IMoveAilment, IStat } from '@/types';
import { BASE_URL, Limit, QueryKeys, getList, getMultiple } from '@/utils';

export const useMovesQuery = () => {
  const limit = 50;
  const [offset, setOffset] = useState(0);

  const { data: movesPage, status: movesStatus } = useQuery({
    queryKey: [QueryKeys.MOVES, limit, offset],
    queryFn: () => getList<IMove>(`move`, limit, offset),
    placeholderData: keepPreviousData,
  });

  const [status, stats] = useQueries({
    queries: [
      {
        queryKey: [QueryKeys.STATUS],
        queryFn: () =>
          getMultiple<IMoveAilment>(
            `${BASE_URL}/move-ailment?limit=${Limit.ALL}`,
          ),
      },
      {
        queryKey: [QueryKeys.STATS],
        queryFn: () => getMultiple<IStat>(`${BASE_URL}/stat`),
      },
    ],
  });

  return {
    setOffset,
    moves: movesPage?.results,
    movesCount: movesPage?.count ?? 0,
    movesStatus,
    status,
    stats,
  };
};
