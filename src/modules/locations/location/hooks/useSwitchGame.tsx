import { useQueries, useQuery, UseQueryResult } from '@tanstack/react-query';

import { useUrlParam } from '@/hooks';
import {
  BASE_URL,
  getGame,
  getMultiple,
  getSingle,
  Limit,
  QueryKeys,
  regionGames,
} from '@/utils';

import type {
  IEncounterConditionValue,
  IEncounterMethod,
  ILocation,
} from '@/types';

export const useSwitchGame = (name: string) => {
  const [gameParam, setGame] = useUrlParam(`game`);

  const locationQuery: UseQueryResult<ILocation, Error> = useQuery({
    queryKey: [QueryKeys.LOCATION, name],
    queryFn: () => getSingle(`${BASE_URL}/location/${name}`),
  });
  const encounterQuery: UseQueryResult<IEncounterConditionValue[], Error> =
    useQuery({
      queryKey: [QueryKeys.ENCOUNTER.CONDITION],
      queryFn: () =>
        getMultiple(`${BASE_URL}/encounter-condition-value?limit=${Limit.ALL}`),
    });

  const methodQuery: UseQueryResult<IEncounterMethod[], Error> = useQuery({
    queryKey: [QueryKeys.ENCOUNTER.METHOD],
    queryFn: () =>
      getMultiple(`${BASE_URL}/encounter-method?limit=${Limit.ALL}`),
  });

  const areaQuery = useQueries({
    queries: locationQuery.data
      ? locationQuery.data?.areas.map((area) => {
          return {
            queryKey: [QueryKeys.AREA, area.url],
            queryFn: () => getSingle(area.url),
            enabled: !!locationQuery.data.areas,
          };
        })
      : [],
  });

  // The game is in the URL (?game=red), by default the main game of the
  // region of the location
  const regionName = locationQuery.data?.region?.name ?? ``;
  const game = getGame(gameParam ?? ``)?.name ?? regionGames[regionName] ?? ``;

  return {
    game,
    setGame,
    isPending:
      locationQuery.isPending ||
      encounterQuery.isPending ||
      methodQuery.isPending ||
      areaQuery.some((area) => area.isPending),
    isError:
      locationQuery.isError ||
      encounterQuery.isError ||
      methodQuery.isError ||
      areaQuery.some((area) => area.isError),
    error:
      locationQuery.error ||
      encounterQuery.error ||
      methodQuery.error ||
      areaQuery.find((area) => area.error)?.error,
    location: locationQuery.data,
    areas: areaQuery.map((area) => area.data),
    encounter: encounterQuery.data,
    method: methodQuery.data,
  };
};
