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

import { MoveSelect } from './components/MoveSelect';
import { Showdown } from './components/Showdown';
import { MOVES } from './moves';
import styles from './Team.module.scss';
import { TEAM_SIZE, useTeam } from './useTeam';

import type { TeamMember } from './members';
import type { IPokemon } from '@/types';

const typesOf = (pokemon: IPokemon) =>
  pokemon.types.map((t) => t.type.name).filter(isTypeName);

// The types of the attacking moves of a member, or its own types (STAB)
// when none is chosen
const attackTypesOf = (member: TeamMember, pokemon: IPokemon): TypeName[] => {
  const types = member.moves.flatMap((move) => {
    const data = MOVES[move];
    return data && data[2] !== `status` ? [data[1]] : [];
  });
  return types.length > 0 ? types : typesOf(pokemon);
};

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
  const teamNames = team.map((m) => m.name);
  const { pokemon = [], isPending, isError } = usePokemonByNames(teamNames);

  const add = (name: string) => setTeam([...team, { name, moves: [] }]);
  const remove = (name: string) => setTeam(team.filter((m) => m.name !== name));
  const setMoves = (name: string, moves: string[]) =>
    setTeam(team.map((m) => (m.name === name ? { ...m, moves } : m)));
  const memberOf = (p: IPokemon) =>
    team.find((m) => m.name === p.name) ?? { name: p.name, moves: [] };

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

  const attackTypes = [
    ...new Set(pokemon.flatMap((p) => attackTypesOf(memberOf(p), p))),
  ];
  const coverage = offensiveCoverage(attackTypes);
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
        exclude={teamNames}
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
                <h3 className="h3">{t(`team.moves`)}</h3>
                <div className={styles.moves}>
                  {pokemon.map((p) => (
                    <MoveSelect
                      key={p.name}
                      pokemon={p.name}
                      label={names(`pokemon`, p.name)}
                      moves={memberOf(p).moves}
                      onChange={(moves) => setMoves(p.name, moves)}
                    />
                  ))}
                </div>
              </section>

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
                          <th
                            scope="col"
                            key={p.name}
                            title={names(`pokemon`, p.name)}
                          >
                            {/* A sprite: the names would make the table too
                                wide on a phone */}
                            <ImageWithFallback
                              src={p.sprites.front_default ?? ``}
                              alt={names(`pokemon`, p.name)}
                              width={32}
                              height={32}
                              fallbackSrc={`/images/other/unknown.png`}
                            />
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

      <Showdown team={team} onImport={setTeam} />
    </>
  );
}
