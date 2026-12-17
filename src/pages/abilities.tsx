import { useMemo } from 'react';

import {
  keepPreviousData,
  useQuery,
  type UseQueryResult,
} from '@tanstack/react-query';
import { type ColumnDef } from '@tanstack/react-table';

import { Loader, QueryError } from '@/components';
import { Link } from '@/components/Link';
import {
  PAGE_SIZE,
  usePaginatedTableParams,
  useScrollDir,
  useUrlPage,
} from '@/hooks';
import { pickLocalized, useNames, useTranslation } from '@/i18n';
import { Heading, Search } from '@/modules/abilities';
import moves from '@/modules/moves/Moves.module.scss';
import { getList, QueryKeys, type IPage } from '@/utils';

import type { IAbility } from '@/types';

function AbilitiesPage() {
  const { t, locale } = useTranslation();
  const names = useNames();
  // The page is in the URL (?page=2)
  const [pageIndex, setPageIndex] = useUrlPage();
  const limit = PAGE_SIZE;
  const offset = pageIndex * PAGE_SIZE;

  const {
    isPending,
    isError,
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
        header: t(`table.name`),
        cell: (info) => (
          <td className="tBold">
            <Link
              className="tLink"
              href={{
                pathname: `/ability/[name]`,
                query: { name: info.getValue<string>() },
              }}
            >
              {names(`ability`, info.getValue<string>())}
            </Link>
          </td>
        ),
      },
      {
        accessorFn: (row) =>
          pickLocalized(row.flavor_text_entries, locale)?.flavor_text || `-`,
        id: `effect`,
        header: t(`table.effect`),
        cell: (info) => (
          <td className="tEffect">
            <span>{info.getValue<string>()}</span>
          </td>
        ),
      },
    ],
    [t, names, locale],
  );

  const { tableContainerRef, tableHeader, tableBody, tablePagination } =
    usePaginatedTableParams(
      data,
      columns,
      pageIndex,
      setPageIndex,
      abilitiesPage?.count ?? 0,
    );

  if (isError) {
    return <QueryError page />;
  }

  if (isPending) {
    return <Loader page />;
  }

  return (
    <>
      <Heading />
      <main className="mainBig">
        <div className={moves.search}>
          <h2 className="leftH2">{t(`nav.abilities`)}</h2>
          <Search abilities={data} />
        </div>
        <div
          className="tableContainer"
          ref={tableContainerRef}
          // The table can scroll sideways: it must be reachable with the keyboard
          tabIndex={0}
          role="region"
          aria-label={t(`nav.abilities`)}
        >
          <table className="fullWidthTable">
            {tableHeader()}
            {tableBody()}
          </table>
        </div>
        {tablePagination()}
        {scrollBtn()}
      </main>
    </>
  );
}

export default AbilitiesPage;
