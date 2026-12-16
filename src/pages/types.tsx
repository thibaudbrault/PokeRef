import { useQuery, type UseQueryResult } from '@tanstack/react-query';

import { errorToast, Loader } from '@/components';
import { Heading, List } from '@/modules/types';
import styles from '@/modules/types/Types.module.scss';
import { BASE_URL, getMultiple, Limit, QueryKeys, typeOptions } from '@/utils';

import type { IType } from '@/types';

function TypesPage() {
  const {
    isPending,
    isError,
    error,
    data: types,
  }: UseQueryResult<IType[], Error> = useQuery({
    queryKey: [QueryKeys.TYPES],
    // PokeAPI also lists the Stellar, Shadow and unknown types: keep the 18
    // types of the type chart
    queryFn: async () =>
      (await getMultiple<IType>(`${BASE_URL}/type?limit=${Limit.ALL}`)).filter(
        (t) => typeOptions.some((o) => o.value === t.name),
      ),
  });

  if (isError && error instanceof Error) {
    errorToast(error.message, `types`);
  }

  if (isPending) {
    return <Loader />;
  }

  return (
    <>
      <Heading />
      <main className="mainSmall">
        <ul className={styles.list}>
          <List types={types} />
        </ul>
      </main>
    </>
  );
}

export default TypesPage;
