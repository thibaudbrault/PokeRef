import { useQuery } from '@tanstack/react-query';

import {
  BASE_URL,
  QueryKeys,
  getCards,
  getSingle,
  slimPokemon,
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
    slimPokemon(await getSingle<IPokemon>(`${BASE_URL}/pokemon/${name}`)),
});

export const speciesQuery = (name: string, url: string) => ({
  queryKey: [QueryKeys.SPECIES, name],
  queryFn: () => getSingle<IPokemonSpecies>(url),
});

// The places where the Pokémon can be found, loaded with their section
export const useFetchEncounters = (name: string) =>
  useQuery({
    queryKey: [QueryKeys.ENCOUNTER.INDEX, name],
    queryFn: () =>
      getSingle<ILocationAreaEncounter[]>(
        `${BASE_URL}/pokemon/${name}/encounters`,
      ),
  });

// The trading cards of the Pokémon, loaded with their section
export const useFetchCards = (name: string) =>
  useQuery({
    queryKey: [QueryKeys.CARDS, name],
    queryFn: () => getCards(name),
  });

export const useFetchPokemon = (name: string) => {
  const pokemon = useQuery(pokemonQuery(name));

  // Alternative forms (id > FORM_ID_START) have no species page of their own
  const isDefaultForm = !!pokemon.data && pokemon.data.id < FORM_ID_START;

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
    evolution,
  };
};
