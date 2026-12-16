import { useQuery } from '@tanstack/react-query';

import { localizedEntries, pickLocalized, useLocale } from '@/i18n';
import { BASE_URL, getAbilityPokemon, getSingle, QueryKeys } from '@/utils';

import type { IAbility, IAbilityFlavorText, IEffect } from '@/types';

export const useFilterAbility = (name: string) => {
  const locale = useLocale();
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

  const filterEffect = pickLocalized<IEffect>(ability?.effect_entries, locale);

  const filterOverworld = ability?.effect_entries?.find(
    (ae: IEffect) =>
      ae.language.name === `en` && ae.effect.includes(`\n\nOverworld:`),
  );

  const filterDesc = localizedEntries<IAbilityFlavorText>(
    ability?.flavor_text_entries,
    locale,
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
