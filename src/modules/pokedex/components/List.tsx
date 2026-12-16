import { FavoriteButton } from '@/components/FavoriteButton';
import { Link } from '@/components/Link';
import { useNames, useTranslation } from '@/i18n';
import { FORM_ID_START, removeDash, removeLongName } from '@/utils';

import styles from '../Pokedex.module.scss';
import { Sprites } from './Sprites';
import { Types } from './Types';

import type { IPokemon } from '@/types';

type Props = {
  filteredPokedex: IPokemon[];
};

export function List({ filteredPokedex }: Props) {
  const { locale } = useTranslation();
  const names = useNames();
  const label = (name: string) =>
    locale === `en` ? removeLongName(removeDash(name)) : names(`pokemon`, name);
  return (
    <ul className={styles.list} data-test-id="pokemonList">
      {filteredPokedex &&
        filteredPokedex?.map((p: IPokemon) => (
          <li
            className={styles.element}
            key={p.id}
            data-test-id="pokemonElement"
          >
            <Sprites p={p} />
            {p.id < FORM_ID_START && (
              <p className={styles.number}>
                {p.id.toString().padStart(3, `0`)}
              </p>
            )}
            <h2>
              <Link href={`/pokemon/${p.name}`} key={p.name}>
                {label(p.name)}
              </Link>
            </h2>
            <div className={styles.favorite}>
              <FavoriteButton
                name={p.name}
                label={label(p.name)}
                size="small"
              />
            </div>
            <div className={styles.types}>
              <Types p={p} />
            </div>
          </li>
        ))}
    </ul>
  );
}
