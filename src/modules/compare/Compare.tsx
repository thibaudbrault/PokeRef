import { type ReactNode } from 'react';

import { RiCloseLine } from '@meronex/icons/ri';

import { PokemonPicker, QueryError, SmallLoader } from '@/components';
import { Link } from '@/components/Link';
import { usePokemonByNames, useUrlList } from '@/hooks';
import { useNames, useTranslation } from '@/i18n';
import {
  damageMultiplier,
  ImageWithFallback,
  isTypeName,
  TYPES,
} from '@/utils';

import styles from './Compare.module.scss';

import type { IPokemon } from '@/types';

export const MAX_COMPARED = 4;

const STATS = [
  `hp`,
  `attack`,
  `defense`,
  `special-attack`,
  `special-defense`,
  `speed`,
] as const;

// The highest base stat of any Pokémon (Blissey's HP)
const MAX_STAT = 255;

const statOf = (pokemon: IPokemon, stat: string) =>
  pokemon.stats.find((s) => s.stat.name === stat)?.base_stat ?? 0;

// The attacking types that deal more damage than normal, the worst first
const weaknessesOf = (pokemon: IPokemon) => {
  const types = pokemon.types.map((t) => t.type.name).filter(isTypeName);
  return TYPES.map((attack) => ({
    attack,
    multiplier: damageMultiplier(attack, types),
  }))
    .filter((w) => w.multiplier > 1)
    .sort((a, b) => b.multiplier - a.multiplier);
};

const totalOf = (pokemon: IPokemon) =>
  pokemon.stats.reduce((sum, s) => sum + s.base_stat, 0);

// Up to 4 Pokémon side by side: types, abilities, size and base stats. The
// Pokémon are in the URL (?pokemon=pikachu,raichu) so a comparison can be
// shared.
export function Compare() {
  const { t } = useTranslation();
  const names = useNames();
  const [selected, setSelected] = useUrlList(`pokemon`, MAX_COMPARED);
  const { pokemon = [], isPending, isError } = usePokemonByNames(selected);

  const add = (name: string) => setSelected([...selected, name]);
  const remove = (name: string) =>
    setSelected(selected.filter((n) => n !== name));

  // The best value of a row is in bold
  const best = (values: number[]) => Math.max(...values);

  const row = (title: string, cell: (p: IPokemon) => ReactNode) => (
    <tr>
      <th scope="row">{title}</th>
      {pokemon.map((p) => (
        <td key={p.name}>{cell(p)}</td>
      ))}
    </tr>
  );

  const numberRow = (title: string, value: (p: IPokemon) => number) => {
    const top = best(pokemon.map(value));
    return (
      <tr>
        <th scope="row">{title}</th>
        {pokemon.map((p) => (
          <td
            key={p.name}
            className={
              pokemon.length > 1 && value(p) === top ? styles.best : ``
            }
          >
            {value(p)}
          </td>
        ))}
      </tr>
    );
  };

  return (
    <>
      <PokemonPicker
        label={
          selected.length >= MAX_COMPARED
            ? t(`compare.full`, { max: MAX_COMPARED })
            : t(`compare.add`, { max: MAX_COMPARED })
        }
        onSelect={add}
        exclude={selected}
        disabled={selected.length >= MAX_COMPARED}
      />

      {selected.length === 0 ? (
        <p className={styles.empty}>{t(`compare.empty`)}</p>
      ) : isError ? (
        <QueryError />
      ) : isPending ? (
        <SmallLoader />
      ) : (
        <div
          className="tableContainer"
          tabIndex={0}
          role="region"
          aria-label={t(`nav.compare`)}
        >
          <table className={styles.table}>
            <thead>
              <tr>
                <td />
                {pokemon.map((p) => {
                  const label = names(`pokemon`, p.name);
                  return (
                    <th key={p.name} scope="col">
                      <ImageWithFallback
                        src={
                          p.sprites.other?.[`official-artwork`]
                            ?.front_default ??
                          p.sprites.front_default ??
                          ``
                        }
                        alt=""
                        width={120}
                        height={120}
                        fallbackSrc={`/images/other/unknown.png`}
                      />
                      <div className={styles.name}>
                        <Link
                          href={{
                            pathname: `/pokemon/[name]`,
                            query: { name: p.name },
                          }}
                        >
                          {label}
                        </Link>
                        <button
                          type="button"
                          onClick={() => remove(p.name)}
                          aria-label={t(`compare.remove`, { name: label })}
                          title={t(`compare.remove`, { name: label })}
                        >
                          <RiCloseLine aria-hidden />
                        </button>
                      </div>
                      <Link
                        className={styles.teamLink}
                        href={{ pathname: `/team`, query: { add: p.name } }}
                      >
                        {t(`team.add`)}
                      </Link>
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {row(t(`pokemon.types`), (p) => (
                <div className={styles.types}>
                  {p.types.map((pt) => (
                    <div
                      className="type"
                      data-type={pt.type.name}
                      key={pt.type.name}
                    >
                      <Link
                        href={{
                          pathname: `/type/[name]`,
                          query: { name: pt.type.name },
                        }}
                      >
                        <span>{names(`type`, pt.type.name)}</span>
                      </Link>
                    </div>
                  ))}
                </div>
              ))}
              {row(t(`compare.weaknesses`), (p) => {
                const weaknesses = weaknessesOf(p);
                return weaknesses.length === 0 ? (
                  t(`compare.noWeakness`)
                ) : (
                  <ul className={styles.weaknesses}>
                    {weaknesses.map((w) => (
                      <li key={w.attack}>
                        <span className="type" data-type={w.attack}>
                          {names(`type`, w.attack)}
                        </span>
                        <span>×{w.multiplier}</span>
                      </li>
                    ))}
                  </ul>
                );
              })}
              {row(t(`pokemon.abilities`), (p) => (
                <ul className={styles.abilities}>
                  {p.abilities.map((pa) => (
                    <li key={pa.ability.name}>
                      <Link
                        className="tLink"
                        href={{
                          pathname: `/ability/[name]`,
                          query: { name: pa.ability.name },
                        }}
                      >
                        {names(`ability`, pa.ability.name)}
                      </Link>
                      {pa.is_hidden && ` (${t(`common.hiddenAbility`)})`}
                    </li>
                  ))}
                </ul>
              ))}
              {row(t(`pokemon.height`), (p) => `${p.height / 10} m`)}
              {row(t(`pokemon.weight`), (p) => `${p.weight / 10} kg`)}
              {STATS.map((stat) => {
                const top = best(pokemon.map((p) => statOf(p, stat)));
                return (
                  <tr key={stat}>
                    <th scope="row">{t(`stat.${stat}`)}</th>
                    {pokemon.map((p) => {
                      const value = statOf(p, stat);
                      return (
                        <td
                          key={p.name}
                          className={
                            pokemon.length > 1 && value === top
                              ? styles.best
                              : ``
                          }
                        >
                          <div className={styles.stat}>
                            <span>{value}</span>
                            <div
                              className={styles.bar}
                              style={{ width: `${(value / MAX_STAT) * 100}%` }}
                              aria-hidden
                            />
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
              {numberRow(t(`pokemon.total`), totalOf)}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
