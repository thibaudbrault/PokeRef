import { useState } from 'react';

import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { BASE_URL, Limit, QueryKeys, getList, getMultiple } from '@/utils';

import type { IBerry, IItem } from '@/types';

export const useItemsQuery = () => {
  const limit = 50;
  const [offset, setOffset] = useState(0);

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
    setOffset,
    items: itemsPage?.results,
    itemsCount: itemsPage?.count ?? 0,
    itemsStatus,
    berries,
    berriesStatus,
  };
};
