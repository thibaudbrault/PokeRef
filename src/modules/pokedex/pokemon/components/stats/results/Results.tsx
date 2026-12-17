import { useTranslation } from '@/i18n';
import { natureMultiplier } from '@/utils';

import { type IStatsForm } from '../calculator/Calculator';
import styles from '../Stats.module.scss';

import type { IPokemonStat } from '@/types';

type Props = {
  stats: IStatsForm;
  baseStat: IPokemonStat[];
};

export function Results({ stats, baseStat }: Props) {
  const { t } = useTranslation();
  const getNatureInfluence = (stat: string) =>
    natureMultiplier(stats.nature, stat);

  return (
    <table className={styles.results}>
      <thead className="tHead">
        <tr>
          <th>{t(`stat.hp`)}</th>
          <th>{t(`stat.attack`)}</th>
          <th>{t(`stat.defense`)}</th>
          <th>{t(`stat.special-attack`)}</th>
          <th>{t(`stat.special-defense`)}</th>
          <th>{t(`stat.speed`)}</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td>
            {Math.floor(
              (stats.level / 100) *
                (baseStat[0].base_stat * 2 + stats.hpIv + stats.hpEv / 4) +
                stats.level +
                10,
            )}
          </td>
          <td>
            {Math.floor(
              ((stats.level / 100) *
                (baseStat[1].base_stat * 2 +
                  stats.attackIv +
                  stats.attackEv / 4) +
                5) *
                getNatureInfluence(`attack`),
            )}
          </td>
          <td>
            {Math.floor(
              ((stats.level / 100) *
                (baseStat[2].base_stat * 2 +
                  stats.defenseIv +
                  stats.defenseEv / 4) +
                5) *
                getNatureInfluence(`defense`),
            )}
          </td>
          <td>
            {Math.floor(
              ((stats.level / 100) *
                (baseStat[3].base_stat * 2 +
                  stats.specialAttackIv +
                  stats.specialAttackEv / 4) +
                5) *
                getNatureInfluence(`special-attack`),
            )}
          </td>
          <td>
            {Math.floor(
              ((stats.level / 100) *
                (baseStat[4].base_stat * 2 +
                  stats.specialDefenseIv +
                  stats.specialDefenseEv / 4) +
                5) *
                getNatureInfluence(`special-defense`),
            )}
          </td>
          <td>
            {Math.floor(
              ((stats.level / 100) *
                (baseStat[5].base_stat * 2 +
                  stats.speedIv +
                  stats.speedEv / 4) +
                5) *
                getNatureInfluence(`speed`),
            )}
          </td>
        </tr>
      </tbody>
    </table>
  );
}
