import Image from 'next/image';

import { Link } from '@/components/Link';
import { useNames, useTranslation } from '@/i18n';
import { FORM_ID_START } from '@/utils';
import { getGame } from '@/utils/games';

import styles from '../Data.module.scss';

import type { IPokemon, IPokemonSpecies } from '@/types';

type Props = {
  pokemon: IPokemon;
  species?: IPokemonSpecies;
  game: string;
};

export function Description({ pokemon, species, game }: Props) {
  const { t, locale } = useTranslation();
  const names = useNames();
  // The description of the game in the page language, or else in English
  const descriptionIn = (language: string) =>
    species?.flavor_text_entries?.find(
      (sf) => sf.language.name === language && sf.version.name === game,
    );
  const filterDesc = game
    ? (descriptionIn(locale) ?? descriptionIn(`en`))
    : undefined;

  return (
    <>
      <ul>
        {pokemon.id < FORM_ID_START && (
          <li className={styles.desc}>
            <span>
              {filterDesc && filterDesc?.flavor_text ? (
                filterDesc?.flavor_text
                  .replace(`\u000c`, ` `)
                  .replace(`POKéMON`, `Pokémon`)
              ) : (
                <span className="bold">{t(`pokemon.noDescription`)}</span>
              )}
            </span>
            <p>
              Pokémon{` `}
              <i>{getGame(game)?.label ?? game}</i>
            </p>
          </li>
        )}
        <li className={styles.types}>
          {pokemon?.types?.map((pt) => (
            <div className="type" id={pt.type.name} key={pt.type.name}>
              <Link
                href={{
                  pathname: `/type/[name]`,
                  query: { name: pt.type.name },
                }}
              >
                <Image
                  src={`/images/types/${pt.type.name}.png`}
                  alt={names(`type`, pt.type.name)}
                  width={25}
                  height={25}
                />
                <span>{names(`type`, pt.type.name)}</span>
              </Link>
            </div>
          ))}
        </li>
        <li className={styles.oldTypes}>
          {pokemon.past_types.map((pp) => (
            <p key={pp.generation.name}>
              {t(`pokemon.pastTypes`, {
                generation: pp.generation.name.split(`-`)[1].toUpperCase(),
              })}
              {` `}
              {pp.types.map((ppt) => (
                <span key={ppt.type.name}>{names(`type`, ppt.type.name)}</span>
              ))}
            </p>
          ))}
        </li>
      </ul>
    </>
  );
}
