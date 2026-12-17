import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { PAGE_SIZE, useUrlPage } from '@/hooks';
import { BASE_URL, Limit, QueryKeys, getList, getMultiple } from '@/utils';

import type { IBerry, IItem } from '@/types';

export const useItemsQuery = () => {
  // The page is in the URL (?page=2)
  const [pageIndex, setPageIndex] = useUrlPage();
  const limit = PAGE_SIZE;
  const offset = pageIndex * PAGE_SIZE;

  const { data: itemsPage, status: itemsStatus } = useQuery({
    queryKey: [QueryKeys.ITEMS, limit, offset],
    queryFn: () => getList<IItem>(`item`, limit, offset),
    placeholderData: keepPreviousData,
  });

  const { data: berries, status: berriesStatus } = useQuery({
    queryKey: [QueryKeys.BERRIES],
    queryFn: () => getMultiple<IBerry>(`${BASE_URL}/berry?limit=${Limit.ALL}`),
  });

  return {
    pageIndex,
    setPageIndex,
    items: itemsPage?.results,
    itemsCount: itemsPage?.count ?? 0,
    itemsStatus,
    berries,
    berriesStatus,
  };
};
