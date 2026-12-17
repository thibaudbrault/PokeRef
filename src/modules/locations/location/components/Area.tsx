import { useCallback, useMemo } from 'react';

import { ColumnDef } from '@tanstack/react-table';

import { Link } from '@/components/Link';
import { useTableParams } from '@/hooks';
import { pickLocalized, useNames, useTranslation } from '@/i18n';
import {
  IEncounter,
  IEncounterConditionValue,
  IEncounterMethod,
  ILocationArea,
  IName,
  IPokemonEncounter,
} from '@/types';

import styles from '../../Locations.module.scss';

type Props = {
  area: ILocationArea;
  encounter?: IEncounterConditionValue[];
  method?: IEncounterMethod[];
  game?: string;
};

export function Area({ area, encounter, method, game }: Props) {
  const { t, locale } = useTranslation();
  const names = useNames();
  const filteredArea = useMemo(() => {
    return area?.pokemon_encounters
      .map((a) => {
        const version_details = a.version_details.filter(
          (av) => av.version.name === game,
        );
        return {
          ...a,
          version_details,
        };
      })
      .filter((a) => a.version_details.length);
  }, [area, game]);

  const filteredEncounter = useCallback(
    (condition: string) => {
      return encounter?.find(
        (e: IEncounterConditionValue) => e.name === condition,
      );
    },
    [encounter],
  );

  const filteredMethod = useCallback(
    (condition: string) => {
      return method?.find((m: IEncounterMethod) => m.name === condition);
    },
    [method],
  );

  const data = useMemo(() => filteredArea, [filteredArea]);

  const columns = useMemo<ColumnDef<IPokemonEncounter>[]>(
    () => [
      {
        accessorKey: `pokemon.name`,
        id: `sort`,
        header: t(`table.pokemon`),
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
      /* eslint-disable @eslint-react/no-array-index-key -- the encounter details
         have no id and can be identical; they are static and rendered in the same
         order in every column */
      {
        accessorFn: (row) => row.version_details[0].encounter_details,
        id: `level`,
        header: t(`table.level`),
        cell: (info) => (
          <td>
            {info.getValue<IEncounter[]>().map((i, index) => (
              <p key={index}>{i.max_level}</p>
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
            {info.getValue<IEncounter[]>().map((i, index) => (
              <p key={index}>{i.chance} %</p>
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
            {info.getValue<IEncounter[]>().map((i, index) => (
              <p key={index}>
                {
                  pickLocalized<IName>(
                    filteredMethod(i.method.name)?.names,
                    locale,
                  )?.name
                }
              </p>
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
            {info.getValue<IEncounter[]>().map((i, index) =>
              i.condition_values.length > 1 ? (
                <p key={index}>
                  {i.condition_values.map((icv) => (
                    <span key={icv.name}>
                      {
                        pickLocalized<IName>(
                          filteredEncounter(icv.name)?.names,
                          locale,
                        )?.name
                      }
                    </span>
                  ))}
                </p>
              ) : i.condition_values.length === 1 ? (
                <p key={index}>
                  {
                    pickLocalized<IName>(
                      filteredEncounter(i.condition_values[0].name)?.names,
                      locale,
                    )?.name
                  }
                </p>
              ) : (
                <p key={index}>-</p>
              ),
            )}
          </td>
        ),
      },
      /* eslint-enable @eslint-react/no-array-index-key */
    ],
    [filteredEncounter, filteredMethod, t, names, locale],
  );

  const { tableContainerRef, tableHeader, tableBody } = useTableParams(
    data,
    columns,
  );

  return (
    <section className="section">
      <div
        className="tableContainer"
        ref={tableContainerRef}
        // The table can scroll sideways: it must be reachable with the keyboard
        tabIndex={0}
        role="region"
        aria-label={t(`table.pokemon`)}
      >
        <table className={styles.table}>
          {tableHeader()}
          {tableBody()}
          <tfoot>
            <tr>
              <td colSpan={5}>{t(`location.notInGame`)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
}
