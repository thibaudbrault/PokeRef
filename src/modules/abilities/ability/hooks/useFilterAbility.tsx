import { useQuery } from '@tanstack/react-query';

import { BASE_URL, getAbilityPokemon, getSingle, QueryKeys } from '@/utils';

import type { IAbility, IAbilityFlavorText, IEffect } from '@/types';

export const useFilterAbility = (name: string) => {
  const {
    isPending,
    isError,
    error,
    data: ability,
  } = useQuery({
    queryKey: [QueryKeys.ABILITY.INDEX, name],
    queryFn: () => getSingle<IAbility>(`${BASE_URL}/ability/${name}`),
  });

  const { data: pokemon } = useQuery({
    queryKey: [QueryKeys.ABILITY.POKEMON, name],
    queryFn: () => getAbilityPokemon(name),
    enabled: !!ability,
  });

  const filterEffect = ability?.effect_entries?.find(
    (ae: IEffect) => ae.language.name === `en`,
  );

  const filterOverworld = ability?.effect_entries?.find(
    (ae: IEffect) =>
      ae.language.name === `en` && ae.effect.includes(`\n\nOverworld:`),
  );

  const filterDesc = ability?.flavor_text_entries?.filter(
    (af: IAbilityFlavorText) => af.language.name === `en`,
  );

  return {
    isPending,
    isError,
    error,
    ability,
    pokemon,
    filterEffect,
    filterOverworld,
    filterDesc,
  };
};
