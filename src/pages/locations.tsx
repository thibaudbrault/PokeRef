import * as Tabs from '@radix-ui/react-tabs';
import { useQuery, type UseQueryResult } from '@tanstack/react-query';
import dynamic from 'next/dynamic';

import { errorToast, Loader } from '@/components';
import { useUrlParam } from '@/hooks';
import { Heading, List } from '@/modules/locations';
import { BASE_URL, getMultiple, Limit, QueryKeys, regionNames } from '@/utils';

import type { IRegion } from '@/types';

const RegionsMethod = dynamic(() =>
  import(`@/utils`).then((res) => res.RegionsMethod),
);

function LocationsPage() {
  // The region is in the URL (?region=johto), the first one by default
  const [regionParam, setRegion] = useUrlParam(`region`);
  const location = regionNames.find((r) => r === regionParam) ?? regionNames[0];
  const {
    isPending,
    isError,
    error,
    data: locations,
  }: UseQueryResult<IRegion[], Error> = useQuery({
    queryKey: [QueryKeys.REGIONS],
    queryFn: () => getMultiple(`${BASE_URL}/region?limit=${Limit.ALL}`),
  });

  if (isError && error instanceof Error) {
    errorToast(error.message, `regions`);
  }

  if (isPending) {
    return <Loader />;
  }

  return (
    <>
      <Heading />
      <Tabs.Root
        className="TabsRootMain"
        value={location}
        onValueChange={(value) =>
          setRegion(value === regionNames[0] ? undefined : value)
        }
      >
        <RegionsMethod />
        <Tabs.Content value={location}>
          <List location={location} locations={locations} />
        </Tabs.Content>
      </Tabs.Root>
    </>
  );
}

export default LocationsPage;
