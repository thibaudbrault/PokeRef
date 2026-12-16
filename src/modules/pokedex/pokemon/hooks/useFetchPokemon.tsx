import { useQueries, useQuery } from '@tanstack/react-query';

import {
  BASE_URL,
  QueryKeys,
  getCards,
  getPokemonTypes,
  getSingle,
  withoutMoves,
  FORM_ID_START,
} from '@/utils';

import type {
  IEvolutionChain,
  ILocationAreaEncounter,
  IPokemon,
  IPokemonSpecies,
} from '@/types';

export const pokemonQuery = (name: string) => ({
  queryKey: [QueryKeys.POKEMON.INDEX, name],
  queryFn: async () =>
    withoutMoves(await getSingle<IPokemon>(`${BASE_URL}/pokemon/${name}`)),
});

export const speciesQuery = (name: string, url: string) => ({
  queryKey: [QueryKeys.SPECIES, name],
  queryFn: () => getSingle<IPokemonSpecies>(url),
});

export const useFetchPokemon = (name: string) => {
  const [pokemon, location, cards] = useQueries({
    queries: [
      pokemonQuery(name),
      {
        queryKey: [QueryKeys.ENCOUNTER.INDEX, name],
        queryFn: () =>
          getSingle<ILocationAreaEncounter[]>(
            `${BASE_URL}/pokemon/${name}/encounters`,
          ),
      },
      {
        queryKey: [QueryKeys.CARDS, name],
        queryFn: () => getCards(name),
      },
    ],
  });

  // Alternative forms (id > FORM_ID_START) have no species page of their own
  const isDefaultForm = !!pokemon.data && pokemon.data.id < FORM_ID_START;

  const types = useQuery({
    queryKey: [QueryKeys.TYPES, name],
    queryFn: () => getPokemonTypes(pokemon.data as IPokemon),
    enabled: isDefaultForm,
  });

  const species = useQuery({
    ...speciesQuery(name, pokemon.data?.species.url ?? ``),
    enabled: isDefaultForm,
  });

  const evolutionChainUrl = species.data?.evolution_chain?.url;

  const evolution = useQuery({
    queryKey: [QueryKeys.EVOLUTION, name],
    queryFn: () => getSingle<IEvolutionChain>(evolutionChainUrl as string),
    enabled: !!evolutionChainUrl,
  });

  return {
    pokemonId: pokemon.data?.id ?? null,
    pokemon,
    species,
    types,
    location,
    evolution,
    cards,
  };
};
