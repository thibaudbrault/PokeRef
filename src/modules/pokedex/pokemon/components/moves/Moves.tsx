import { useMemo, useState } from 'react';

import * as Tabs from '@radix-ui/react-tabs';
import { type CellContext, type ColumnDef } from '@tanstack/react-table';
import Image from 'next/image';

import { QueryError, SmallLoader } from '@/components';
import { Link } from '@/components/Link';
import { useTableParams } from '@/hooks';
import { useNames, useTranslation } from '@/i18n';
import { LearnMethod, removeDash, uppercase } from '@/utils';

import {
  useFetchMachines,
  useFetchMoves,
  type IMoveWithDetails,
} from '../../hooks';
import styles from './Moves.module.scss';

import type { IMoveAilment } from '@/types';

type Props = {
  version: string;
  name: string;
};

// Stable reference: the table must not receive a new array on every render
const NO_MOVES: IMoveWithDetails[] = [];

export function Moves({ version, name }: Props) {
  const { t } = useTranslation();
  const names = useNames();
  const [learn, setLearn] = useState<string>(`level-up`);
  const [toggle, setToggle] = useState<number>(0);

  const learnHeader = () => {
    if (learn === `level-up`) {
      return t(`table.level`);
    } else if (learn === `machine`) {
      return t(`table.machine`);
    }
    return `-`;
  };

  const { isPending, isError, pokemonMoves } = useFetchMoves(
    version,
    learn,
    name,
  );

  const { machines } = useFetchMachines(version, name);

  const getFirstCellValue = (info: CellContext<IMoveWithDetails, unknown>) => {
    if (learn === `level-up`) {
      if (info.getValue<number>() > 0) {
        return info.getValue<number>();
      } else if (info.getValue<number>() === 0) {
        // Level 0 means the move is learned when evolving
        return t(`table.evolution`);
      }
    }
    if (learn === `machine`) {
      // Match the machine by move name: the rows can be sorted, so their
      // index does not match the order of the machines
      const machine = machines?.find(
        (m) => m.move.name === info.row.original.move.name,
      );
      return machine ? uppercase(machine.item.name) : t(`table.machine`);
    } else {
      return `-`;
    }
  };

  const data = pokemonMoves ?? NO_MOVES;

  const columns = useMemo<ColumnDef<IMoveWithDetails>[]>(
    () => [
      {
        accessorFn: (row) => {
          if (learn === `level-up`) {
            return row.version_group_details[0].level_learned_at;
          }
        },
        id: learn === `level-up` || learn === `machine` ? `sort` : `level`,
        header: learnHeader(),
        cell: (info) => <td>{getFirstCellValue(info)}</td>,
      },
      {
        accessorKey: `move.name`,
        id: `name`,
        header: t(`table.name`),
        cell: (info) => (
          <td className="tBold">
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
      {
        accessorKey: `details.type.name`,
        id: `type`,
        header: t(`table.type`),
        cell: (info) => (
          <td>
            <Link
              href={{
                pathname: `/type/[name]`,
                query: { name: info.getValue<string>() },
              }}
            >
              <Image
                src={`/images/types/${info.getValue<string>()}.png`}
                alt={info.getValue<string>()}
                width={32}
                height={32}
                style={{ cursor: `pointer` }}
              />
            </Link>
          </td>
        ),
      },
      {
        accessorKey: `details.damage_class.name`,
        id: `category`,
        header: t(`table.category`),
        cell: (info) => (
          <td className="tCategory" id={info.getValue<string>()}>
            <div>
              <Image
                alt={info.getValue<string>()}
                width={20}
                height={20}
                src={`/images/status/move-${info.getValue()}.png`}
              />
              <span>{info.getValue<string>()}</span>
            </div>
          </td>
        ),
      },
      {
        accessorKey: `details.power`,
        id: `power`,
        header: t(`table.power`),
        cell: (info) => (
          <td className="tCapitalize">{info.getValue<string>() || `-`}</td>
        ),
      },
      {
        accessorKey: `details.pp`,
        id: `pp`,
        header: t(`table.pp`),
        cell: (info) => (
          <td className="tCapitalize">{info.getValue<string>()}</td>
        ),
      },
      {
        accessorKey: `details.accuracy`,
        id: `accuracy`,
        header: t(`table.accuracy`),
        cell: (info) => (
          <td className="tCapitalize">{info.getValue<string>() || `-`}</td>
        ),
      },
      {
        accessorKey: `details.priority`,
        id: `priority`,
        header: t(`table.priority`),
        cell: (info) => (
          <td className="tCapitalize">{info.getValue<string>()}</td>
        ),
      },
      {
        accessorKey: `details.meta.ailment`,
        id: `status`,
        header: t(`table.status`),
        cell: (info) => (
          <td className="tCapitalize">
            {info.getValue()
              ? removeDash(info?.getValue<IMoveAilment>().name).replace(
                  `none`,
                  `-`,
                )
              : `-`}
          </td>
        ),
      },
    ],

    //eslint-disable-next-line react-hooks/exhaustive-deps
    [learn, version, t, names],
  );

  const { tableContainerRef, tableHeader, tableBody } = useTableParams(
    data,
    columns,
  );

  if (isError) {
    return <QueryError section={{ id: `moves`, title: t(`pokemon.moves`) }} />;
  }

  if (isPending) {
    return <SmallLoader />;
  }

  return (
    <Tabs.Root
      className={`${styles.section} TabsRootSection`}
      id="moves"
      defaultValue={String(toggle)}
    >
      <h3 className="h3">{t(`pokemon.moves`)}</h3>
      <LearnMethod setToggle={setToggle} setLearn={setLearn} />
      <Tabs.Content value={String(toggle)}>
        <div
          className="tableContainer"
          ref={tableContainerRef}
          // The table can scroll sideways: it must be reachable with the keyboard
          tabIndex={0}
          role="region"
          aria-label={t(`pokemon.moves`)}
        >
          <table className="fullWidthTable">
            {tableHeader()}
            {tableBody()}
            <tfoot>
              <tr>
                <td colSpan={9}>{t(`pokemon.noMove`)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      </Tabs.Content>
    </Tabs.Root>
  );
}
