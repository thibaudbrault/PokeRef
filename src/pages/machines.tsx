import { useMemo } from 'react';

import {
  keepPreviousData,
  useQuery,
  type UseQueryResult,
} from '@tanstack/react-query';
import { type ColumnDef } from '@tanstack/react-table';

import { GenNav, Loader, QueryError } from '@/components';
import { Link } from '@/components/Link';
import { useTableParams, useUrlParam } from '@/hooks';
import { useGameLabel, useNames, useTranslation } from '@/i18n';
import { Heading } from '@/modules/machines';
import { allGames, getGame, getMachines, QueryKeys, uppercase } from '@/utils';

import type { IMachine } from '@/types';

function MachinesPage() {
  const { t } = useTranslation();
  const gameLabel = useGameLabel();
  const names = useNames();
  // The game is in the URL (?game=red), the first one by default
  const [gameParam, setGame] = useUrlParam(`game`);
  const game = getGame(gameParam ?? ``) ?? allGames[0];

  const { isPending, isError, data }: UseQueryResult<IMachine[], Error> =
    useQuery({
      queryKey: [QueryKeys.MACHINES, game.versionGroup],
      queryFn: () => getMachines(game.versionGroup),
      placeholderData: keepPreviousData,
    });

  const columns = useMemo<ColumnDef<IMachine>[]>(
    () => [
      {
        accessorKey: `item.name`,
        id: `sort`,
        header: t(`table.name`),
        cell: (info) => (
          <td className="tBold">{uppercase(info.getValue<string>())}</td>
        ),
      },
      {
        accessorKey: `move.name`,
        id: `move`,
        header: t(`table.move`),
        cell: (info) => (
          <td>
            <Link
              className="tLink"
              href={{
                pathname: `/move/[name]`,
                query: { name: info.getValue<string>() },
              }}
            >
              {names(`move`, info.getValue<string>())}
            </Link>
          </td>
        ),
      },
    ],
    [t, names],
  );

  const { tableContainerRef, tableHeader, tableBody } = useTableParams(
    data,
    columns,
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
        <h2 className="leftH2">{t(`nav.machines`)}</h2>
        <h4 className="leftSubtitle">
          {t(`common.gameSelected`)}
          {` `}
          <span className="bold">{gameLabel(game)}</span>
        </h4>
        <GenNav game={game.name} setGame={setGame} />
        <div
          className="tableContainer"
          ref={tableContainerRef}
          // The table can scroll sideways: it must be reachable with the keyboard
          tabIndex={0}
          role="region"
          aria-label={t(`nav.machines`)}
        >
          <table className="fullWidthTable">
            {tableHeader()}
            {tableBody()}
            <tfoot>
              <tr>
                <td colSpan={2}>{t(`common.noDataForGame`)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </main>
    </>
  );
}

export default MachinesPage;

export { getMachinesStaticProps as getStaticProps } from '@/server/prefetch';
