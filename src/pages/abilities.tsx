import { useMemo } from 'react';

import {
  keepPreviousData,
  useQuery,
  type UseQueryResult,
} from '@tanstack/react-query';
import { type ColumnDef } from '@tanstack/react-table';

import { errorToast, Loader } from '@/components';
import { Link } from '@/components/Link';
import {
  PAGE_SIZE,
  usePaginatedTableParams,
  useScrollDir,
  useUrlPage,
} from '@/hooks';
import { Heading, Search } from '@/modules/abilities';
import moves from '@/modules/moves/Moves.module.scss';
import { getList, QueryKeys, removeDash, type IPage } from '@/utils';

import type { IAbility } from '@/types';

function AbilitiesPage() {
  // The page is in the URL (?page=2)
  const [pageIndex, setPageIndex] = useUrlPage();
  const limit = PAGE_SIZE;
  const offset = pageIndex * PAGE_SIZE;

  const {
    isPending,
    isError,
    error,
    data: abilitiesPage,
  }: UseQueryResult<IPage<IAbility>, Error> = useQuery({
    queryKey: [QueryKeys.ABILITIES, limit, offset],
    queryFn: () => getList<IAbility>(`ability`, limit, offset),
    placeholderData: keepPreviousData,
  });

  const data = abilitiesPage?.results;
  const { scrollBtn } = useScrollDir();

  const columns = useMemo<ColumnDef<IAbility>[]>(
    () => [
      {
        accessorKey: `name`,
        id: `name`,
        header: `Name`,
        cell: (info) => (
          <td className="tBold">
            <Link
              className="tLink"
              href={{
                pathname: `/ability/[name]`,
                query: { name: info.getValue<string>() },
              }}
            >
              {removeDash(info.getValue<string>())}
            </Link>
          </td>
        ),
      },
      {
        accessorFn: (row) =>
          row.flavor_text_entries.find((rf) => {
            return rf.language.name === `en`;
          })?.flavor_text || `-`,
        id: `effect`,
        header: `Effect`,
        cell: (info) => (
          <td className="tEffect">
            <span>{info.getValue<string>()}</span>
          </td>
        ),
      },
    ],
    [],
  );

  const { tableContainerRef, tableHeader, tableBody, tablePagination } =
    usePaginatedTableParams(
      data,
      columns,
      pageIndex,
      setPageIndex,
      abilitiesPage?.count ?? 0,
    );

  if (isError && error instanceof Error) {
    errorToast(error.message, `abilities`);
  }

  if (isPending) {
    return <Loader />;
  }

  return (
    <>
      <Heading />
      <main className="mainBig">
        <div className={moves.search}>
          <h2 className="leftH2">Abilities</h2>
          <Search abilities={data} />
        </div>
        <section className="tableContainer" ref={tableContainerRef}>
          <table className="fullWidthTable">
            {tableHeader()}
            {tableBody()}
          </table>
        </section>
        {tablePagination()}
        {scrollBtn()}
      </main>
    </>
  );
}

export default AbilitiesPage;
