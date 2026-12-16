import { Fragment, type ReactNode } from 'react';

import { type MessageKey, useNames, useTranslation } from '@/i18n';

import styles from './Evolution.module.scss';

import type { IEvolutionDetail } from '@/types';

type Props = {
  details: IEvolutionDetail[];
};

const timesOfDay: Record<string, MessageKey> = {
  day: `evo.day`,
  night: `evo.night`,
  dusk: `evo.dusk`,
};

const physicalStats: Record<number, MessageKey> = {
  1: `evo.attackGreater`,
  0: `evo.attackEqual`,
  [-1]: `evo.defenseGreater`,
};

// How a Pokémon evolves: one line per way, each one a list of conditions
// (`Level 30, holding X, during the night`) with the values highlighted
export function Conditions({ details }: Props) {
  const { t } = useTranslation();
  const names = useNames();

  // The message with its {values} in <span>
  const rich = (key: MessageKey, values: Record<string, ReactNode> = {}) => (
    <>
      {t(key)
        .split(/(\{\w+\})/)
        .map((part, i) => {
          const name = /^\{(\w+)\}$/.exec(part)?.[1];
          return name && name in values ? (
            // eslint-disable-next-line @eslint-react/no-array-index-key -- the parts of a message never move
            <span key={i}>{values[name]}</span>
          ) : (
            part
          );
        })}
    </>
  );

  const conditions = (d: IEvolutionDetail): ReactNode[] => {
    switch (d.trigger.name) {
      case `shed`:
        return [rich(`evo.shed`)];
      case `take-damage`:
        return [rich(`evo.takeDamage`)];
    }

    const list: ReactNode[] = [];
    if (d.trigger.name === `trade`) {
      list.push(rich(`evo.trade`));
    } else if (d.trigger.name === `use-item` && d.item) {
      list.push(rich(`evo.use`, { item: names(`item`, d.item.name) }));
    } else if (d.min_level) {
      list.push(rich(`evo.level`, { level: d.min_level }));
    } else if (d.trigger.name === `level-up`) {
      list.push(rich(`evo.levelUp`));
    }
    if (d.item && d.trigger.name !== `use-item`) {
      list.push(rich(`evo.use`, { item: names(`item`, d.item.name) }));
    }
    if (d.held_item) {
      list.push(rich(`evo.holding`, { item: names(`item`, d.held_item.name) }));
    }
    if (d.trade_species) {
      list.push(
        rich(`evo.tradeWith`, {
          pokemon: names(`pokemon`, d.trade_species.name),
        }),
      );
    }
    if (d.known_move) {
      list.push(
        rich(`evo.knowing`, { move: names(`move`, d.known_move.name) }),
      );
    }
    if (d.known_move_type) {
      list.push(
        rich(`evo.knowingType`, {
          type: names(`type`, d.known_move_type.name),
        }),
      );
    }
    if (d.min_affection) {
      list.push(rich(`evo.affection`, { value: d.min_affection }));
    }
    if (d.min_happiness) {
      list.push(rich(`evo.happiness`, { value: d.min_happiness }));
    }
    if (d.min_beauty) {
      list.push(rich(`evo.beauty`, { value: d.min_beauty }));
    }
    if (d.location) {
      list.push(
        rich(`evo.at`, { location: names(`location`, d.location.name) }),
      );
    }
    if (timesOfDay[d.time_of_day]) {
      list.push(rich(timesOfDay[d.time_of_day]));
    }
    if (d.needs_overworld_rain) {
      list.push(rich(`evo.rain`));
    }
    if (d.party_species) {
      list.push(
        rich(`evo.partySpecies`, {
          pokemon: names(`pokemon`, d.party_species.name),
        }),
      );
    }
    if (d.party_type) {
      list.push(
        rich(`evo.partyType`, { type: names(`type`, d.party_type.name) }),
      );
    }
    if (
      d.relative_physical_stats !== null &&
      d.relative_physical_stats in physicalStats
    ) {
      list.push(rich(physicalStats[d.relative_physical_stats]));
    }
    if (d.turn_upside_down) {
      list.push(rich(`evo.upsideDown`));
    }
    if (d.gender === 1 || d.gender === 2) {
      list.push(rich(d.gender === 1 ? `evo.female` : `evo.male`));
    }
    return list;
  };

  return details.map((detail, index) => (
    // eslint-disable-next-line @eslint-react/no-array-index-key -- evolution details have no id and can be identical; the list is static
    <p className={styles.text} key={index}>
      {conditions(detail).map((condition, i) => (
        // eslint-disable-next-line @eslint-react/no-array-index-key -- the conditions never move
        <Fragment key={i}>
          {i > 0 && `, `}
          {condition}
        </Fragment>
      ))}
    </p>
  ));
}
