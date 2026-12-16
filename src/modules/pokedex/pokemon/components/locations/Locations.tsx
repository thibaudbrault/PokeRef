import { useMemo } from 'react';

import { QueryError, SmallLoader } from '@/components';
import { useTableParams } from '@/hooks';
import { useTranslation } from '@/i18n';
import styles from '@/modules/locations/Locations.module.scss';
import { removeDash } from '@/utils';

import { useFetchEncounters } from '../../hooks';

import type { IEncounter, ILocationAreaEncounter } from '@/types';
import type { ColumnDef } from '@tanstack/react-table';

type Props = {
  name: string;
  game: string;
};

// Loads the places where the Pokémon can be found when the section is shown
export function Locations({ name, game }: Props) {
  const { t } = useTranslation();
  const { data, isPending, isError } = useFetchEncounters(name);
  if (isPending) {
    return <SmallLoader />;
  }
  if (isError) {
    return (
      <QueryError
        section={{ id: `locations`, title: t(`pokemon.locations`) }}
      />
    );
  }
  return <LocationsTable location={data} game={game} />;
}

type TableProps = {
  location: ILocationAreaEncounter[];
  game: string;
};

function LocationsTable({ location, game }: TableProps) {
  const { t } = useTranslation();
  const filteredLocation = location
    .map((l) => {
      const version_details = l.version_details.filter(
        (lv) => lv.version.name === game,
      );
      return {
        ...l,
        version_details,
      };
    })
    .filter((l) => l.version_details.length);

  //eslint-disable-next-line react-hooks/exhaustive-deps
  const data = useMemo(() => filteredLocation, [location, game]);

  const columns = useMemo<ColumnDef<ILocationAreaEncounter>[]>(
    () => [
      {
        accessorKey: `location_area.name`,
        id: `sort`,
        header: t(`table.location`),
        cell: (info) => (
          <td className="tBold">
            {removeDash(info.getValue<string>()).replace(
              /kanto|johto|hoenn|sinnoh|unova|kalos|alola|galar|hisui|paldea|area|sea/g,
              ``,
            )}
          </td>
        ),
      },
      {
        accessorFn: (row) => row.version_details[0].encounter_details,
        id: `level`,
        header: t(`table.level`),
        cell: (info) => (
          <td>
            {info.getValue<IEncounter[]>().map((i) => (
              <p key={i.max_level}>{i.max_level}</p>
            ))}
          </td>
        ),
      },
      {
        accessorFn: (row) => row.version_details[0].encounter_details,
        id: `chance`,
        header: t(`table.probability`),
        cell: (info) => (
          <td>
            {info.getValue<IEncounter[]>().map((i) => (
              <p key={i.chance}>{i.chance} %</p>
            ))}
          </td>
        ),
      },
      {
        accessorFn: (row) => row.version_details[0].encounter_details,
        id: `method`,
        header: t(`table.method`),
        cell: (info) => (
          <td>
            {info.getValue<IEncounter[]>().map((i) => (
              <p key={i.method.name}>{removeDash(i.method.name)}</p>
            ))}
          </td>
        ),
      },
      {
        accessorFn: (row) => row.version_details[0].encounter_details,
        id: `condition`,
        header: t(`table.condition`),
        cell: (info) => (
          <td>
            {info
              .getValue<IEncounter[]>()
              .map((i) =>
                i.condition_values.length > 0 ? (
                  i.condition_values.map((icv) => (
                    <p key={icv.name}>{removeDash(icv.name)}</p>
                  ))
                ) : (
                  <p key={i.min_level + i.max_level}>-</p>
                ),
              )}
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

  return (
    <section className="section" id="locations">
      <h3 className="h3">{t(`pokemon.locations`)}</h3>
      <div
        className="tableContainer"
        ref={tableContainerRef}
        // The table can scroll sideways: it must be reachable with the keyboard
        tabIndex={0}
        role="region"
        aria-label={t(`pokemon.locations`)}
      >
        <table className={styles.table}>
          {tableHeader()}
          {tableBody()}
          <tfoot>
            <tr>
              <td colSpan={5}>{t(`pokemon.notInNature`)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
}
