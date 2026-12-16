import { RiCloseLine } from '@meronex/icons/ri';

import { PokemonPicker, QueryError, SmallLoader } from '@/components';
import { Link } from '@/components/Link';
import { usePokemonByNames } from '@/hooks';
import { useNames, useTranslation } from '@/i18n';
import { Results } from '@/modules/types/calculator';
import {
  damageMultiplier,
  ImageWithFallback,
  isTypeName,
  offensiveCoverage,
  TYPES,
  type TypeName,
} from '@/utils';

import styles from './Team.module.scss';
import { TEAM_SIZE, useTeam } from './useTeam';

import type { IPokemon } from '@/types';

const typesOf = (pokemon: IPokemon) =>
  pokemon.types.map((t) => t.type.name).filter(isTypeName);

const MULTIPLIERS: Record<number, string> = {
  0: `0×`,
  0.25: `¼×`,
  0.5: `½×`,
  2: `2×`,
  4: `4×`,
};

// A type is a threat when at least this many members are weak to it and none
// resists it
const THREAT = 2;

export function Team() {
  const { t } = useTranslation();
  const names = useNames();
  const [team, setTeam] = useTeam();
  const { pokemon = [], isPending, isError } = usePokemonByNames(team);

  const add = (name: string) => setTeam([...team, name]);
  const remove = (name: string) => setTeam(team.filter((n) => n !== name));

  // How each attacking type hits each member
  const defense = TYPES.map((attack) => {
    const multipliers = pokemon.map((p) =>
      damageMultiplier(attack, typesOf(p)),
    );
    const weak = multipliers.filter((m) => m > 1).length;
    const resist = multipliers.filter((m) => m < 1).length;
    return { attack, multipliers, weak, resist };
  });
  const threats = defense
    .filter((d) => d.weak >= THREAT && d.resist === 0)
    .map((d) => d.attack);

  // The types of the members, as the types of their STAB moves
  const stab = [...new Set(pokemon.flatMap(typesOf))];
  const coverage = offensiveCoverage(stab);
  const typesWith = (test: (multiplier: number) => boolean): TypeName[] =>
    coverage.filter((c) => test(c.multiplier)).map((c) => c.type);

  return (
    <>
      <PokemonPicker
        label={
          team.length >= TEAM_SIZE
            ? t(`team.full`)
            : t(`team.addMember`, { count: team.length, max: TEAM_SIZE })
        }
        onSelect={add}
        exclude={team}
        disabled={team.length >= TEAM_SIZE}
      />

      {isError ? (
        <QueryError />
      ) : isPending ? (
        <SmallLoader />
      ) : (
        <>
          <ul className={styles.members} aria-label={t(`team.members`)}>
            {Array.from({ length: TEAM_SIZE }, (_, i) => {
              const p = pokemon[i];
              if (!p) {
                return (
                  <li key={`empty-${i}`} className={styles.emptySlot}>
                    {t(`team.emptySlot`)}
                  </li>
                );
              }
              const label = names(`pokemon`, p.name);
              return (
                <li key={p.name} className={styles.member}>
                  <button
                    type="button"
                    className={styles.remove}
                    onClick={() => remove(p.name)}
                    aria-label={t(`team.remove`, { name: label })}
                    title={t(`team.remove`, { name: label })}
                  >
                    <RiCloseLine aria-hidden />
                  </button>
                  <ImageWithFallback
                    src={p.sprites.front_default ?? ``}
                    alt=""
                    width={96}
                    height={96}
                    fallbackSrc={`/images/other/unknown.png`}
                  />
                  <Link
                    className={styles.memberName}
                    href={{
                      pathname: `/pokemon/[name]`,
                      query: { name: p.name },
                    }}
                  >
                    {label}
                  </Link>
                  <div className={styles.types}>
                    {typesOf(p).map((type) => (
                      <span key={type} className="type" data-type={type}>
                        {names(`type`, type)}
                      </span>
                    ))}
                  </div>
                </li>
              );
            })}
          </ul>

          {pokemon.length === 0 ? (
            <p className={styles.intro}>{t(`team.empty`)}</p>
          ) : (
            <>
              <section className={styles.section}>
                <h3 className="h3">{t(`team.defense`)}</h3>
                <p className={styles.intro}>{t(`team.defenseIntro`)}</p>
                {threats.length > 0 ? (
                  <Results
                    title={t(`team.threats`)}
                    groups={[{ label: t(`team.threatsLabel`), types: threats }]}
                  />
                ) : (
                  <p className={styles.good}>{t(`team.noThreat`)}</p>
                )}
                <div
                  className="tableContainer"
                  tabIndex={0}
                  role="region"
                  aria-label={t(`team.defense`)}
                >
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th scope="col">{t(`team.attackingType`)}</th>
                        {pokemon.map((p) => (
                          <th scope="col" key={p.name}>
                            {names(`pokemon`, p.name)}
                          </th>
                        ))}
                        <th scope="col">{t(`team.weak`)}</th>
                        <th scope="col">{t(`team.resist`)}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {defense.map((d) => (
                        <tr
                          key={d.attack}
                          className={
                            threats.includes(d.attack) ? styles.threat : ``
                          }
                        >
                          <th scope="row">
                            <span className="type" data-type={d.attack}>
                              {names(`type`, d.attack)}
                            </span>
                          </th>
                          {d.multipliers.map((m, i) => (
                            <td
                              key={pokemon[i].name}
                              data-multiplier={m}
                              className={styles.multiplier}
                            >
                              {MULTIPLIERS[m] ?? ``}
                            </td>
                          ))}
                          <td className={styles.count}>{d.weak}</td>
                          <td className={styles.count}>{d.resist}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>

              <section className={styles.section}>
                <h3 className="h3">{t(`team.offense`)}</h3>
                <p className={styles.intro}>{t(`team.offenseIntro`)}</p>
                <Results
                  title={t(`team.coverage`)}
                  groups={[
                    {
                      label: t(`calculator.superEffective`),
                      types: typesWith((m) => m > 1),
                    },
                    {
                      label: t(`team.notCovered`),
                      types: typesWith((m) => m <= 1),
                    },
                  ]}
                />
              </section>
            </>
          )}
        </>
      )}
    </>
  );
}
