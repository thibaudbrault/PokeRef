import { keepPreviousData, useQueries, useQuery } from '@tanstack/react-query';

import { PAGE_SIZE, useUrlPage } from '@/hooks';
import { IMove, IMoveAilment, IStat } from '@/types';
import { BASE_URL, Limit, QueryKeys, getList, getMultiple } from '@/utils';

// The status conditions and the stats are only loaded with their tab
export const useMovesQuery = (tab?: string) => {
  // The page is in the URL (?page=2)
  const [pageIndex, setPageIndex] = useUrlPage();
  const limit = PAGE_SIZE;
  const offset = pageIndex * PAGE_SIZE;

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
        enabled: tab === `status`,
      },
      {
        queryKey: [QueryKeys.STATS],
        queryFn: () => getMultiple<IStat>(`${BASE_URL}/stat`),
        enabled: tab === `stats`,
      },
    ],
  });

  return {
    pageIndex,
    setPageIndex,
    moves: movesPage?.results,
    movesCount: movesPage?.count ?? 0,
    movesStatus,
    status,
    stats,
  };
};
