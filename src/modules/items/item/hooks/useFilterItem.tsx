import { useQuery } from '@tanstack/react-query';

import { pickLocalized, useLocale } from '@/i18n';
import { BASE_URL, getSingle, QueryKeys } from '@/utils';

import type { IItem } from '@/types';

export const useFilterItem = (name: string) => {
  const locale = useLocale();
  const {
    isPending,
    isError,
    error,
    data: item,
  } = useQuery({
    queryKey: [QueryKeys.ITEM, name],
    queryFn: () => getSingle<IItem>(`${BASE_URL}/item/${name}`),
  });

  const filterEffect = pickLocalized(item?.effect_entries, locale);

  return { isPending, isError, error, item, filterEffect };
};
