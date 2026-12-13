import { useQuery } from '@tanstack/react-query';

import { BASE_URL, getSingle, QueryKeys } from '@/utils';

import type { IItem } from '@/types';

export const useFilterItem = (name: string) => {
  const {
    isPending,
    isError,
    error,
    data: item,
  } = useQuery({
    queryKey: [QueryKeys.ITEM, name],
    queryFn: () => getSingle<IItem>(`${BASE_URL}/item/${name}`),
  });

  const filterEffect =
    item && item?.effect_entries?.find((ie) => ie.language.name === `en`);

  return { isPending, isError, error, item, filterEffect };
};
