import { useMemo } from 'react';

import { useQuery, type UseQueryResult } from '@tanstack/react-query';
import { type ColumnDef } from '@tanstack/react-table';
import Image from 'next/image';

import { QueryError, SmallLoader } from '@/components';
import { Link } from '@/components/Link';
import { useTableParams } from '@/hooks';
import { useTranslation } from '@/i18n';
import { getPokemonForms, QueryKeys, removeDash } from '@/utils';

import type { IPokemon, IPokemonForm } from '@/types';

type Props = {
  pokemon: IPokemon;
};

export function Forms({ pokemon }: Props) {
  const { t } = useTranslation();
  const {
    isPending,
    isError,
    data: forms,
  }: UseQueryResult<IPokemonForm[], Error> = useQuery({
    queryKey: [QueryKeys.FORMS, pokemon.name],
    queryFn: () => getPokemonForms(pokemon),
  });

  const data = useMemo(
    () => forms?.filter((f: IPokemonForm) => f.form_name !== `unknown`),
    [forms],
  );

  const columns = useMemo<ColumnDef<IPokemonForm>[]>(
    () => [
      {
        accessorKey: `sprites.front_default`,
        id: `sprite`,
        header: t(`table.sprite`),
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
        accessorFn: (row) => row.form_name,
        id: `sort`,
        header: t(`table.name`),
        cell: (info) => (
          <td className="tBold">{removeDash(info.getValue<string>())}</td>
        ),
      },
      {
        accessorKey: `is_battle_only`,
        id: `battle`,
        header: t(`pokemon.onlyInBattle`),
        cell: (info) => {
          if (info.getValue<boolean>()) {
            return <td>{t(`common.yes`)}</td>;
          }
          return <td>{t(`common.no`)}</td>;
        },
      },
      {
        accessorKey: `is_mega`,
        id: `mega`,
        header: t(`pokemon.mega`),
        cell: (info) => {
          if (info.getValue<boolean>()) {
            return <td>{t(`common.yes`)}</td>;
          }
          return <td>{t(`common.no`)}</td>;
        },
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
                  src={`/images/types/${info.getValue()}.png` || ``}
                  alt={`-`}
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
                  src={`/images/types/${info.getValue()}.png` || ``}
                  alt={`-`}
                  width={15}
                  height={15}
                />
                <span>{info.getValue<string>()}</span>
              </Link>
            </div>
          </td>
        ),
      },
    ],
    [t],
  );

  const { tableContainerRef, tableHeader, tableBody } = useTableParams(
    data,
    columns,
  );

  if (isError) {
    return <QueryError section={{ id: `forms`, title: t(`pokemon.forms`) }} />;
  }

  if (isPending) {
    return <SmallLoader />;
  }

  return (
    <section className="section" id="forms">
      <h3 className="h3">{t(`pokemon.forms`)}</h3>
      <div
        className="tableContainer"
        ref={tableContainerRef}
        // The table can scroll sideways: it must be reachable with the keyboard
        tabIndex={0}
        role="region"
        aria-label={t(`pokemon.forms`)}
      >
        <table className="fullWidthTable">
          {tableHeader()}
          {tableBody()}
        </table>
      </div>
    </section>
  );
}
