import Image from 'next/image';

import { useTranslation } from '@/i18n';
import { FORM_ID_START } from '@/utils';

import styles from '../Data.module.scss';

import type { IPokemon, IPokemonSpecies } from '@/types';

type Props = {
  pokemon: IPokemon;
  species?: IPokemonSpecies;
};

export function Sprite({ pokemon, species }: Props) {
  const { t } = useTranslation();
  return (
    <>
      <div className={styles.imageContainer}>
        <Image
          className={styles.image}
          src={pokemon.sprites.other[`official-artwork`].front_default}
          alt={pokemon.name}
          width={256}
          height={256}
        />
      </div>
      {pokemon.id < FORM_ID_START && (
        <>
          {species?.is_legendary && (
            <span className={styles.special}>{t(`pokemon.legendary`)}</span>
          )}
          {species?.is_mythical && (
            <span className={styles.special}>{t(`pokemon.mythical`)}</span>
          )}
          {species?.is_baby && (
            <span className={styles.special}>{t(`pokemon.baby`)}</span>
          )}
        </>
      )}
    </>
  );
}
