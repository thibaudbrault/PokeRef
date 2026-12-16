import { useMemo } from 'react';

import { type ColumnDef } from '@tanstack/react-table';

import { Link } from '@/components/Link';
import { useTableParams } from '@/hooks';
import { useNames, useTranslation } from '@/i18n';
import styles from '@/modules/abilities/ability/Ability.module.scss';
import { ImageWithFallback } from '@/utils';

import type { IAbility, IPokemon } from '@/types';

type Props = {
  ability?: IAbility;
  pokemon?: IPokemon[];
};

export function Table({ ability, pokemon }: Props) {
  const { t } = useTranslation();
  const names = useNames();
  const data = useMemo(
    () => pokemon && pokemon.length > 0 && pokemon,
    [pokemon],
  );

  const columns = useMemo<ColumnDef<IPokemon>[]>(
    () => [
      {
        accessorKey: `sprites.front_default`,
        id: `sprite`,
        header: t(`table.sprites`),
        cell: (info) => (
          <td>
            <ImageWithFallback
              src={info.getValue<string>() || ``}
              alt="-"
              width={96}
              height={96}
              fallbackSrc={`/images/other/unknown.png`}
            />
          </td>
        ),
      },
      {
        accessorKey: `name`,
        id: `sort`,
        header: t(`table.name`),
        cell: (info) => (
          <td className="tBold">
            <Link
              className="tLink"
              href={{
                pathname: `/pokemon/[name]`,
                query: { name: info.getValue<string>() },
              }}
            >
              {names(`pokemon`, info.getValue<string>())}
            </Link>
          </td>
        ),
      },
      {
        accessorFn: (row) => row.abilities[0].ability.name,
        id: `firstAbility`,
        header: () => (
          <span>
            1<sup className={styles.sup}>st</sup> ability
          </span>
        ),
        cell: (info) => (
          <td>
            <Link
              href={{
                pathname: `/ability/[name]`,
                query: { name: info.getValue<string>() },
              }}
              className={
                info.getValue<string>() === ability?.name
                  ? `tLink bold`
                  : `tLink`
              }
            >
              {names(`pokemon`, info.getValue<string>())}
            </Link>
          </td>
        ),
      },
      {
        accessorFn: (row) =>
          row.abilities.length > 1 ? row?.abilities?.[1].ability.name : `-`,
        id: `secondAbility`,
        header: () => (
          <span>
            2<sup className={styles.sup}>nd</sup> ability
          </span>
        ),
        cell: (info) => (
          <td>
            <Link
              href={{
                pathname: `/ability/[name]`,
                query: { name: info.getValue<string>() },
              }}
              className={
                info.getValue<string>() === ability?.name
                  ? `tLink bold`
                  : `tLink`
              }
            >
              {names(`pokemon`, info.getValue<string>())}
            </Link>
          </td>
        ),
      },
      {
        accessorFn: (row) =>
          row.abilities.length > 2 ? row?.abilities?.[2].ability.name : `-`,
        id: `thirdAbility`,
        header: () => <span>{t(`common.hiddenAbility`)}</span>,
        cell: (info) => (
          <td>
            <Link
              href={{
                pathname: `/ability/[name]`,
                query: { name: info.getValue<string>() },
              }}
              className={
                info.getValue<string>() === ability?.name
                  ? `tLink bold`
                  : `tLink`
              }
            >
              {names(`pokemon`, info.getValue<string>())}
            </Link>
          </td>
        ),
      },
    ],
    [ability?.name, t, names],
  );

  const { tableContainerRef, tableHeader, tableBody } = useTableParams(
    data,
    columns,
  );

  return (
    <section className="tableContainer" ref={tableContainerRef}>
      <table className="fullWidthTable">
        {tableHeader()}
        {tableBody()}
      </table>
    </section>
  );
}
