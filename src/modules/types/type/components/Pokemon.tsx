import { useMemo } from 'react';

import { type ColumnDef } from '@tanstack/react-table';
import Image from 'next/image';

import { Link } from '@/components/Link';
import { useTableParams } from '@/hooks';
import { useNames, useTranslation } from '@/i18n';
import styles from '@/modules/types/type/Type.module.scss';
import { FORM_ID_START } from '@/utils';

import type { IPokemon } from '@/types';

type Props = {
  typeName?: string;
  pokemon?: IPokemon[];
};

export function Pokemon({ typeName, pokemon }: Props) {
  const { t } = useTranslation();
  const names = useNames();
  const data = useMemo(
    () =>
      pokemon &&
      pokemon.length > 0 &&
      pokemon.filter((p) => p.id < FORM_ID_START),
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
            <Image
              src={info.getValue<string>() || ``}
              alt="-"
              width={96}
              height={96}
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
        accessorFn: (row) => row.types[0].type.name,
        id: `type1`,
        header: () => (
          <span>
            1<sup className="sup">st</sup> type
          </span>
        ),
        cell: (info) => (
          <td className="tType">
            <div className="type" id={info.getValue<string>()}>
              <Link
                href={{
                  pathname: `/type/[name]`,
                  query: { name: info.getValue<string>() },
                }}
              >
                <Image
                  src={`/images/types/${info.getValue()}.png`}
                  alt={info.getValue<string>()}
                  width={15}
                  height={15}
                />
                <span>{info.getValue<string>()}</span>
              </Link>
            </div>
          </td>
        ),
      },
      {
        accessorFn: (row) => row.types.length > 1 && row.types?.[1].type.name,
        id: `type2`,
        header: () => (
          <span>
            2<sup className="sup">nd</sup> type
          </span>
        ),
        cell: (info) =>
          info.getValue() ? (
            <td className="tType">
              <div className="type" id={info.getValue<string>()}>
                <Link
                  href={{
                    pathname: `/type/[name]`,
                    query: { name: info.getValue<string>() },
                  }}
                >
                  <Image
                    src={`/images/types/${info.getValue()}.png` || ``}
                    alt={`-`}
                    width={15}
                    height={15}
                  />
                  <span>{info.getValue<string>()}</span>
                </Link>
              </div>
            </td>
          ) : (
            <td>-</td>
          ),
      },
    ],
    [t, names],
  );

  const { tableContainerRef, tableHeader, tableBody } = useTableParams(
    data,
    columns,
  );

  return (
    <section className="section">
      <h3 className="h3">{t(`table.pokemon`)}</h3>
      {data && (
        <h4 className={styles.subtitle}>
          {t(`type.count`, {
            count: data.length,
            type: names(`type`, typeName ?? ``),
          })}
        </h4>
      )}
      <div
        className="tableContainer"
        ref={tableContainerRef}
        // The table can scroll sideways: it must be reachable with the keyboard
        tabIndex={0}
        role="region"
        aria-label={t(`table.pokemon`)}
      >
        {data && data.length > 0 && (
          <table className="fullWidthTable">
            {tableHeader()}
            {tableBody()}
          </table>
        )}
      </div>
    </section>
  );
}
