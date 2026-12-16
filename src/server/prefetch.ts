import { dehydrate, QueryClient } from '@tanstack/react-query';

import { isLocale } from '@/i18n/locales';
import { getNames, type NameResource } from '@/server/names';
import {
  allGames,
  BASE_URL,
  Limit,
  QueryKeys,
  withoutMoves,
  FORM_ID_START,
} from '@/utils';

import { isValidName } from './api';
import { fetchAll, fetchJson, getMachines, NotFoundError } from './pokeapi';

import type {
  IItem,
  IAbility,
  ILocation,
  IMove,
  IPokemon,
  IPokemonSpecies,
  IType,
} from '@/types';
import type { DehydratedState } from '@tanstack/react-query';
import type { GetStaticPaths, GetStaticProps } from 'next';

type ILocalizedName = { name: string; language: { name: string } };

// Detail pages are rendered on the server the first time they are requested,
// then served statically and regenerated in the background once a day
// (Incremental Static Regeneration). Their main data is put in the React Query
// cache under the same keys as the client hooks, so the HTML contains the
// page's content (good for SEO) and the browser does not fetch it again.

const ONE_DAY = 60 * 60 * 24;
const ONE_HOUR = 60 * 60;

export type PrefetchedProps = {
  dehydratedState: DehydratedState;
  // The name of the resource in the language of the page (French pages)
  displayName?: string;
};

// The name in the language of the page, so the server renders it in the title
// and the heading. The page still works (with the slug) if it is not found.
const getDisplayName = async (
  resource: NameResource,
  name: string,
  locale?: string,
) => {
  if (!locale || locale === `en` || !isLocale(locale)) {
    return undefined;
  }
  try {
    return (await getNames(locale))[resource][name];
  } catch {
    return undefined;
  }
};

export const getDetailStaticPaths: GetStaticPaths = async () => ({
  paths: [],
  fallback: `blocking`,
});

const createGetStaticProps =
  (
    resource: NameResource,
    prefetch: (queryClient: QueryClient, name: string) => Promise<unknown>,
  ): GetStaticProps<PrefetchedProps> =>
  async ({ params, locale }) => {
    const name = params?.name;
    if (!isValidName(name)) {
      return { notFound: true };
    }
    const queryClient = new QueryClient();
    let displayName: string | undefined;
    try {
      [, displayName] = await Promise.all([
        prefetch(queryClient, name),
        getDisplayName(resource, name, locale),
      ]);
    } catch (error) {
      if (error instanceof NotFoundError) {
        return { notFound: true, revalidate: ONE_HOUR };
      }
      throw error;
    }
    return {
      props: {
        dehydratedState: dehydrate(queryClient),
        ...(displayName && { displayName }),
      },
      revalidate: ONE_DAY,
    };
  };

// The machines page needs the 1,700 machines of every game: fetch them once a
// day on the server instead of from every visitor's browser. If PokeAPI is
// down while building, the page loads them from /api/machines instead.
export const getMachinesStaticProps: GetStaticProps<
  Partial<PrefetchedProps>
> = async () => {
  const queryClient = new QueryClient();
  try {
    // The page shows the first game by default
    const version = allGames[0].versionGroup;
    await queryClient.fetchQuery({
      queryKey: [QueryKeys.MACHINES, version],
      queryFn: () => getMachines(version),
    });
  } catch (error) {
    console.error(`Could not prefetch the machines`, error);
    return { props: {}, revalidate: ONE_HOUR };
  }
  return {
    props: { dehydratedState: dehydrate(queryClient) },
    revalidate: ONE_DAY,
  };
};

const fetchList = async <T>(url: string) => {
  const list = await fetchJson<{ results: { url: string }[] }>(url);
  return fetchAll<T>(list.results.map((r) => r.url));
};

export const getPokemonStaticProps = createGetStaticProps(
  `pokemon`,
  async (queryClient, name) => {
    const [pokemon] = await Promise.all([
      queryClient.fetchQuery({
        queryKey: [QueryKeys.POKEMON.INDEX, name],
        queryFn: async () =>
          // The page loads the moves through /api/pokemon/[name]/moves: the
          // full list (most of the payload) is not needed in the HTML
          withoutMoves(
            await fetchJson<IPokemon>(`${BASE_URL}/pokemon/${name}`),
          ),
      }),
      queryClient.fetchQuery({
        queryKey: [QueryKeys.ENCOUNTER.INDEX, name],
        queryFn: () => fetchJson(`${BASE_URL}/pokemon/${name}/encounters`),
      }),
    ]);
    // Alternative forms (id > FORM_ID_START) have no species of their own
    if (pokemon.id >= FORM_ID_START) {
      return;
    }
    const [species] = await Promise.all([
      queryClient.fetchQuery({
        queryKey: [QueryKeys.SPECIES, name],
        queryFn: async () => {
          const species = await fetchJson<IPokemonSpecies>(pokemon.species.url);
          // Only the texts in the languages of the site are displayed
          return {
            ...species,
            flavor_text_entries: species.flavor_text_entries.filter((f) =>
              isLocale(f.language.name),
            ),
            genera: species.genera.filter((g) => isLocale(g.language.name)),
            names: species.names.filter((n) => isLocale(n.language.name)),
          };
        },
      }),
      queryClient.fetchQuery({
        queryKey: [QueryKeys.TYPES, name],
        queryFn: () => fetchAll(pokemon.types.map((t) => t.type.url)),
      }),
    ]);
    const evolutionChainUrl = species.evolution_chain?.url;
    if (evolutionChainUrl) {
      await queryClient.fetchQuery({
        queryKey: [QueryKeys.EVOLUTION, name],
        queryFn: () => fetchJson(evolutionChainUrl),
      });
    }
  },
);

export const getMoveStaticProps = createGetStaticProps(
  `move`,
  (queryClient, name) =>
    queryClient.fetchQuery({
      queryKey: [QueryKeys.MOVE.INDEX, name],
      queryFn: () => fetchJson<IMove>(`${BASE_URL}/move/${name}`),
    }),
);

export const getAbilityStaticProps = createGetStaticProps(
  `ability`,
  (queryClient, name) =>
    queryClient.fetchQuery({
      queryKey: [QueryKeys.ABILITY.INDEX, name],
      queryFn: () => fetchJson<IAbility>(`${BASE_URL}/ability/${name}`),
    }),
);

export const getItemStaticProps = createGetStaticProps(
  `item`,
  (queryClient, name) =>
    queryClient.fetchQuery({
      queryKey: [QueryKeys.ITEM, name],
      queryFn: () => fetchJson<IItem>(`${BASE_URL}/item/${name}`),
    }),
);

export const getTypeStaticProps = createGetStaticProps(
  `type`,
  (queryClient, name) =>
    queryClient.fetchQuery({
      queryKey: [QueryKeys.TYPE.INDEX, name],
      queryFn: () => fetchJson<IType>(`${BASE_URL}/type/${name}`),
    }),
);

// The encounter methods and conditions (hundreds of resources) are the same
// for every location: fetch them once per server instance, and only keep their
// English name
const encounterNames = new Map<string, Promise<unknown>>();
const getEncounterNames = (resource: string) => {
  if (!encounterNames.has(resource)) {
    const promise = fetchList<{ name: string; names: ILocalizedName[] }>(
      `${BASE_URL}/${resource}?limit=${Limit.ALL}`,
    ).then((list) =>
      list.map(({ name, names }) => ({
        name,
        names: names.filter((n) => isLocale(n.language.name)),
      })),
    );
    // A failure must not be cached
    promise.catch(() => encounterNames.delete(resource));
    encounterNames.set(resource, promise);
  }
  return encounterNames.get(resource);
};

export const getLocationStaticProps = createGetStaticProps(
  `location`,
  async (queryClient, name) => {
    const [location] = await Promise.all([
      queryClient.fetchQuery({
        queryKey: [QueryKeys.LOCATION, name],
        queryFn: () => fetchJson<ILocation>(`${BASE_URL}/location/${name}`),
      }),
      queryClient.fetchQuery({
        queryKey: [QueryKeys.ENCOUNTER.CONDITION],
        queryFn: () => getEncounterNames(`encounter-condition-value`),
      }),
      queryClient.fetchQuery({
        queryKey: [QueryKeys.ENCOUNTER.METHOD],
        queryFn: () => getEncounterNames(`encounter-method`),
      }),
    ]);
    await Promise.all(
      location.areas.map((area) =>
        queryClient.fetchQuery({
          queryKey: [QueryKeys.AREA, area.url],
          queryFn: () => fetchJson(area.url),
        }),
      ),
    );
  },
);
