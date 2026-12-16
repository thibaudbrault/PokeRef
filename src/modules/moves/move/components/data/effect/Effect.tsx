import { useQuery, type UseQueryResult } from '@tanstack/react-query';

import { QueryError, SmallLoader } from '@/components';
import {
  en,
  pickLocalized,
  useNames,
  useTranslation,
  type MessageKey,
} from '@/i18n';
import {
  getMoveTarget,
  QueryKeys,
  removeDash,
  versionGroupLabel,
} from '@/utils';

import styles from '../Data.module.scss';

import type { IDescription, IMove, IMoveTarget } from '@/types';

type Props = {
  move: IMove;
  version: string;
};

export function Effect({ move, version }: Props) {
  const { t, locale } = useTranslation();
  const names = useNames();
  const {
    isPending,
    isError,
    data: target,
  }: UseQueryResult<IMoveTarget[], Error> = useQuery({
    queryKey: [QueryKeys.MOVE.TARGET],
    queryFn: getMoveTarget,
  });

  // The name of a status condition (`paralysis`), translated when known
  const ailmentName = (name: string) => {
    const key = `ailment.${name}`;
    return key in en ? t(key as MessageKey) : removeDash(name);
  };

  const filteredTarget = (condition: string) => {
    return target?.find((t: IMoveTarget) => t.name === condition);
  };

  if (isError) {
    return <QueryError />;
  }

  if (isPending) {
    return <SmallLoader />;
  }

  return (
    <ul className={styles.list}>
      <li>
        <h3 className="h3">{t(`move.effects`)}</h3>

        <p className={styles.text}>
          {/* The summary of the effect only exists in English */}
          {locale === `en` && (
            <>
              <span className="capitalize">
                <i>{names(`move`, move?.name ?? ``)}</i>
                {` `}
              </span>
              {move.effect_entries
                ?.find((me) => me.language.name === `en`)
                ?.short_effect.replace(
                  /\$effect_chance/g,
                  `${move.meta.stat_chance || move.meta.ailment_chance}`,
                )
                .replace(`(100 - accuracy)`, (100 - move.accuracy).toString())
                .toLowerCase()}
              <br />
            </>
          )}
          {pickLocalized(
            move.flavor_text_entries,
            locale,
            (mf) => mf.version_group.name === version,
          )?.flavor_text.replace(/(?<=(?:^|[.?!])\W*)[a-z]/g, (i) =>
            i.toUpperCase(),
          )}
        </p>

        <ul className={styles.meta}>
          {move.meta.ailment?.name !== `none` && (
            <li>
              <p>
                <span className="bold">{t(`move.status`)}</span> :{` `}
                {ailmentName(move.meta.ailment.name)}
              </p>
              {move.meta.ailment_chance !== 0 && (
                <p>
                  {t(`move.inflicts`, {
                    chance: move.meta.ailment_chance,
                    ailment: ailmentName(move.meta.ailment.name),
                  })}
                </p>
              )}
            </li>
          )}
          {move.meta.crit_rate !== 0 && (
            <li>{t(`move.critRate`, { stages: move.meta.crit_rate })}</li>
          )}
          {move.meta.drain > 0 && (
            <li>{t(`move.drain`, { percent: move.meta.drain })}</li>
          )}
          {move.meta.drain < 0 && (
            <li>{t(`move.recoil`, { percent: -move.meta.drain })}</li>
          )}
          {move.meta.flinch_chance !== 0 && (
            <li>{t(`move.flinch`, { chance: move.meta.flinch_chance })}</li>
          )}
          {move.meta.healing > 0 && (
            <li>{t(`move.healing`, { percent: move.meta.healing })}</li>
          )}
          {move.meta.min_hits && (
            <li>
              {t(`move.hits`, {
                min: move.meta.min_hits,
                max: move.meta.max_hits ?? move.meta.min_hits,
              })}
            </li>
          )}
          {move.meta.min_turns && (
            <li>
              {move.meta.min_turns === move.meta.max_turns
                ? t(`move.turnsFixed`, { count: move.meta.min_turns })
                : t(`move.turns`, {
                    min: move.meta.min_turns,
                    max: move.meta.max_turns ?? move.meta.min_turns,
                  })}
            </li>
          )}
        </ul>
      </li>

      <li>
        {move.stat_changes.length > 0 && (
          <>
            <h4 className="h4">{t(`move.statModification`)}</h4>
            <ul className={styles.stat}>
              {move.stat_changes.map((ms) => {
                const effect = t(
                  ms.change < 0 ? `move.statLower` : `move.statRaise`,
                  {
                    stat: names(`stat`, ms.stat.name),
                    stages: Math.abs(ms.change),
                  },
                );
                return (
                  <li key={ms.stat.name}>
                    {move.meta.stat_chance !== 0
                      ? t(`move.statChance`, {
                          effect,
                          chance: move.meta.stat_chance,
                        })
                      : effect}
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </li>

      <li>
        {move.past_values.length > 0 && (
          <>
            <h4 className="h4">{t(`move.changes`)}</h4>
            <ul className={styles.stat}>
              {move.past_values.map((mp) => {
                const changes = [
                  mp.power && t(`move.pastPower`, { power: mp.power }),
                  mp.accuracy &&
                    t(`move.pastAccuracy`, { accuracy: mp.accuracy }),
                  mp.pp && t(`move.pastPp`, { pp: mp.pp }),
                  mp.type &&
                    t(`move.pastType`, { type: names(`type`, mp.type.name) }),
                ].filter(Boolean);
                return (
                  changes.length > 0 && (
                    <li key={mp.version_group.name}>
                      {t(`move.before`, {
                        version: versionGroupLabel(mp.version_group.name),
                      })}
                      {` `}
                      {changes.join(`, `)}
                    </li>
                  )
                );
              })}
            </ul>
          </>
        )}
      </li>

      <li>
        <h4 className="h4">{t(`move.target`)}</h4>
        <p className={styles.target}>
          {
            pickLocalized<IDescription>(
              filteredTarget(move.target.name)?.descriptions,
              locale,
            )?.description
          }
        </p>
      </li>
    </ul>
  );
}
