import { useState } from 'react';

import * as Tabs from '@radix-ui/react-tabs';
import { CircularProgressbar } from 'react-circular-progressbar';

import { Tooltip } from '@/components';
import { useTranslation } from '@/i18n';

import 'react-circular-progressbar/dist/styles.css';

import { Calculator } from './calculator';
import styles from './Stats.module.scss';

import type { IPokemon } from '@/types';

type Props = {
  pokemon: IPokemon;
};

export function Stats({ pokemon }: Props) {
  const { t } = useTranslation();
  const [toggle, setToggle] = useState<number>(1);

  const percentageHp = pokemon.stats[0].base_stat;
  const percentageAtk = pokemon.stats[1].base_stat;
  const percentageDef = pokemon.stats[2].base_stat;
  const percentageSpAtk = pokemon.stats[3].base_stat;
  const percentageSpDef = pokemon.stats[4].base_stat;
  const percentageSpd = pokemon.stats[5].base_stat;
  const percentageTotal =
    pokemon?.stats?.[0]?.base_stat +
    pokemon?.stats?.[1]?.base_stat +
    pokemon?.stats?.[2]?.base_stat +
    pokemon?.stats?.[3]?.base_stat +
    pokemon?.stats?.[4]?.base_stat +
    pokemon?.stats?.[5]?.base_stat;

  const statCalc = (value: number) => {
    if (toggle === 1) {
      return value;
    } else if (toggle === 2) {
      return Math.floor((value * 2 + 5) * 0.9);
    } else if (toggle === 3) {
      return Math.floor(value * 2 + 5);
    } else if (toggle === 4) {
      return Math.floor(value * 2 + 31 + 252 / 4 + 5);
    } else {
      return Math.floor((value * 2 + 31 + 252 / 4 + 5) * 1.1);
    }
  };

  const hpCalc = (value: number) => {
    if (toggle === 1) {
      return value;
    } else if (toggle === 2) {
      return Math.floor(value * 2 + 100 + 10);
    } else if (toggle === 3) {
      return Math.floor(value * 2 + 100 + 10);
    } else if (toggle === 4) {
      return Math.floor(value * 2 + 31 + 252 / 4 + 100 + 10);
    } else {
      return Math.floor(value * 2 + 31 + 252 / 4 + 100 + 10);
    }
  };

  return (
    <>
      <Tabs.Root className="TabsRootSection" id="stats" defaultValue="1">
        <h3 className="h3">{t(`pokemon.baseStats`)}</h3>
        <Tabs.List className="TabsList" aria-label={t(`pokemon.statsSwitch`)}>
          <Tabs.Trigger
            value="1"
            className="TabsTrigger"
            onClick={() => setToggle(1)}
          >
            {t(`pokemon.base`)}
          </Tabs.Trigger>
          <Tabs.Trigger
            value="2"
            className="TabsTrigger"
            onClick={() => setToggle(2)}
            data-tooltip-id="stat-tooltip"
            data-tooltip-content={t(`pokemon.minNegative`)}
          >
            {t(`pokemon.min`)} -
          </Tabs.Trigger>
          <Tabs.Trigger
            value="3"
            className="TabsTrigger"
            onClick={() => setToggle(3)}
            data-tooltip-id="stat-tooltip"
            data-tooltip-content={t(`pokemon.minNeutral`)}
          >
            {t(`pokemon.min`)}
          </Tabs.Trigger>
          <Tabs.Trigger
            value="4"
            className="TabsTrigger"
            onClick={() => setToggle(4)}
            data-tooltip-id="stat-tooltip"
            data-tooltip-content={t(`pokemon.maxNeutral`)}
          >
            {t(`pokemon.max`)}
          </Tabs.Trigger>
          <Tabs.Trigger
            value="5"
            className="TabsTrigger"
            onClick={() => setToggle(5)}
            data-tooltip-id="stat-tooltip"
            data-tooltip-content={t(`pokemon.maxPositive`)}
          >
            {t(`pokemon.max`)} +
          </Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value={String(toggle)}>
          <div className={styles.circles}>
            <CircularProgressbar
              maxValue={toggle === 1 ? 255 : 720}
              value={hpCalc(percentageHp)}
              text={`${hpCalc(percentageHp)} ${t(`statShort.hp`)}`}
              strokeWidth={5}
            />
            <CircularProgressbar
              maxValue={toggle === 1 ? 255 : 720}
              value={statCalc(percentageAtk)}
              text={`${statCalc(percentageAtk)} ${t(`statShort.attack`)}`}
              strokeWidth={5}
            />
            <CircularProgressbar
              maxValue={toggle === 1 ? 255 : 720}
              value={statCalc(percentageDef)}
              text={`${statCalc(percentageDef)} ${t(`statShort.defense`)}`}
              strokeWidth={5}
            />
            <CircularProgressbar
              maxValue={toggle === 1 ? 255 : 720}
              value={statCalc(percentageSpAtk)}
              text={`${statCalc(percentageSpAtk)} ${t(`statShort.special-attack`)}`}
              strokeWidth={5}
            />
            <CircularProgressbar
              maxValue={toggle === 1 ? 255 : 720}
              value={statCalc(percentageSpDef)}
              text={`${statCalc(percentageSpDef)} ${t(`statShort.special-defense`)}`}
              strokeWidth={5}
            />
            <CircularProgressbar
              maxValue={toggle === 1 ? 255 : 720}
              value={statCalc(percentageSpd)}
              text={`${statCalc(percentageSpd)} ${t(`statShort.speed`)}`}
              strokeWidth={5}
            />
          </div>
        </Tabs.Content>
        <Tabs.Content value="1">
          <p className={styles.total}>
            <span className="bold">{t(`pokemon.total`)}</span>:{` `}
            {percentageTotal}
          </p>
        </Tabs.Content>
        <details className={styles.details}>
          <summary>{t(`pokemon.statsCalculator`)}</summary>
          <Calculator baseStat={pokemon.stats} />
        </details>
      </Tabs.Root>
      <Tooltip id="stat-tooltip" />
    </>
  );
}
