import { useMemo } from 'react';

import { type CellContext, type ColumnDef } from '@tanstack/react-table';

import { Link } from '@/components/Link';
import { useTableParams } from '@/hooks';
import { useNames, useTranslation } from '@/i18n';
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

  const columns = useMemo<ColumnDef<IPokemon>[]>(() => {
    // A link to the ability, in bold for the ability of the page; `-` when the
    // Pokémon has no such ability
    const abilityCell = (info: CellContext<IPokemon, unknown>) => {
      const name = info.getValue<string>();
      return (
        <td>
          {name === `-` ? (
            `-`
          ) : (
            <Link
              href={{ pathname: `/ability/[name]`, query: { name } }}
              className={name === ability?.name ? `tLink bold` : `tLink`}
            >
              {names(`ability`, name)}
            </Link>
          )}
        </td>
      );
    };

    return [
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
        header: t(`table.ability1`),
        cell: abilityCell,
      },
      {
        accessorFn: (row) =>
          row.abilities.length > 1 ? row?.abilities?.[1].ability.name : `-`,
        id: `secondAbility`,
        header: t(`table.ability2`),
        cell: abilityCell,
      },
      {
        accessorFn: (row) =>
          row.abilities.length > 2 ? row?.abilities?.[2].ability.name : `-`,
        id: `thirdAbility`,
        header: t(`common.hiddenAbility`),
        cell: abilityCell,
      },
    ];
  }, [ability?.name, t, names]);

  const { tableContainerRef, tableHeader, tableBody } = useTableParams(
    data,
    columns,
  );

  return (
    <div
      className="tableContainer"
      ref={tableContainerRef}
      // The table can scroll sideways: it must be reachable with the keyboard
      tabIndex={0}
      role="region"
      aria-label={t(`table.pokemon`)}
    >
      <table className="fullWidthTable">
        {tableHeader()}
        {tableBody()}
      </table>
    </div>
  );
}
