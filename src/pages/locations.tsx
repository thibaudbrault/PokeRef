import * as Tabs from '@radix-ui/react-tabs';
import { useQuery, type UseQueryResult } from '@tanstack/react-query';
import dynamic from 'next/dynamic';

import { Loader, QueryError } from '@/components';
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
    data: locations,
  }: UseQueryResult<IRegion[], Error> = useQuery({
    queryKey: [QueryKeys.REGIONS],
    queryFn: () => getMultiple(`${BASE_URL}/region?limit=${Limit.ALL}`),
  });

  if (isError) {
    return <QueryError page />;
  }

  if (isPending) {
    return <Loader page />;
  }

  return (
    <>
      <Heading />
      <Tabs.Root
        asChild
        value={location}
        onValueChange={(value) =>
          setRegion(value === regionNames[0] ? undefined : value)
        }
      >
        <main className="TabsRootMain">
          <RegionsMethod />
          <Tabs.Content value={location}>
            <List location={location} locations={locations} />
          </Tabs.Content>
        </main>
      </Tabs.Root>
    </>
  );
}

export default LocationsPage;
