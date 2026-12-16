import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { getPokemonByNames, QueryKeys } from '@/utils';

// Some Pokémon by name (without their moves), in the order of the names.
// While a new list loads, the Pokémon already loaded that are still asked for
// stay displayed.
export const usePokemonByNames = (names: readonly string[]) => {
  const query = useQuery({
    queryKey: [QueryKeys.POKEMON.BY_NAMES, names.join(`,`)],
    queryFn: () => getPokemonByNames(names),
    enabled: names.length > 0,
    placeholderData: keepPreviousData,
  });
  const pokemon =
    names.length === 0 ? [] : query.data?.filter((p) => names.includes(p.name));
  return {
    pokemon,
    isPending: names.length > 0 && query.isPending,
    isError: query.isError,
  };
};
