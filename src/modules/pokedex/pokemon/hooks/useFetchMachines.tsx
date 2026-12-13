import { useQuery } from '@tanstack/react-query';

import { QueryKeys, getPokemonMachines } from '@/utils';

// Machines (TM / HM / TR) a pokemon can use in the version chosen, in the
// same order as its moves learned by machine
export const useFetchMachines = (version: string, name: string) => {
  const { data: machines } = useQuery({
    queryKey: [QueryKeys.POKEMON.MACHINES.INDEX, version, name],
    queryFn: () => getPokemonMachines(name, version),
    enabled: !!version && !!name,
  });

  return { machines };
};
