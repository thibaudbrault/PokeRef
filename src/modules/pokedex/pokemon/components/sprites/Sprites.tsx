import Image from 'next/image';

import { useTranslation } from '@/i18n';

import styles from './Sprites.module.scss';

import type { IPokemon } from '@/types';

type Props = {
  pokemon: IPokemon;
};

export function Sprites({ pokemon }: Props) {
  const { t } = useTranslation();
  return (
    <>
      <section className="section" id="sprites">
        <h3 className="h3">{t(`pokemon.sprites`)}</h3>
        <div className={styles.sprites}>
          <div>
            <Image
              src={pokemon?.sprites?.front_default}
              alt={pokemon.name}
              width={96}
              height={96}
            />
            <p>{t(`pokemon.frontDefault`)}</p>
          </div>
          {pokemon?.sprites?.back_default && (
            <div>
              <Image
                src={pokemon?.sprites?.back_default}
                alt={pokemon.name}
                width={96}
                height={96}
              />
              <p>{t(`pokemon.backDefault`)}</p>
            </div>
          )}
          {pokemon?.sprites?.front_female && (
            <div>
              <Image
                src={pokemon?.sprites?.front_female}
                alt={pokemon.name}
                width={96}
                height={96}
              />
              <p>{t(`pokemon.frontFemale`)}</p>
            </div>
          )}
          {pokemon?.sprites?.back_female && (
            <div>
              <Image
                src={pokemon?.sprites?.back_female}
                alt={pokemon.name}
                width={96}
                height={96}
              />
              <p>{t(`pokemon.backFemale`)}</p>
            </div>
          )}
          {pokemon?.sprites?.front_shiny && (
            <div>
              <Image
                src={pokemon?.sprites?.front_shiny}
                alt={pokemon.name}
                width={96}
                height={96}
              />
              <p>{t(`pokemon.frontShiny`)}</p>
            </div>
          )}
          {pokemon.sprites.back_shiny && (
            <div>
              <Image
                src={pokemon?.sprites?.back_shiny}
                alt={pokemon.name}
                width={96}
                height={96}
              />
              <p>{t(`pokemon.backShiny`)}</p>
            </div>
          )}
          {pokemon?.sprites?.front_shiny_female && (
            <div>
              <Image
                src={pokemon?.sprites?.front_shiny_female}
                alt={pokemon.name}
                width={96}
                height={96}
              />
              <p>{t(`pokemon.frontShinyFemale`)}</p>
            </div>
          )}
          {pokemon?.sprites?.back_shiny_female && (
            <div>
              <Image
                src={pokemon?.sprites?.back_shiny_female}
                alt={pokemon.name}
                width={96}
                height={96}
              />
              <p>{t(`pokemon.backShinyFemale`)}</p>
            </div>
          )}
        </div>
      </section>

      {pokemon.id < 650 && (
        <section className="section">
          <h3 className="h3">{t(`pokemon.animatedSprites`)}</h3>
          <div className={styles.sprites}>
            <div>
              <Image
                src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/${pokemon.id}.gif`}
                alt={pokemon.name}
                width={96}
                height={96}
              />
              <p>{t(`pokemon.frontDefault`)}</p>
            </div>
            <div>
              <Image
                src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/back/${pokemon.id}.gif`}
                alt={pokemon.name}
                width={96}
                height={96}
              />
              <p>{t(`pokemon.backDefault`)}</p>
            </div>
            {pokemon.sprites.front_female && (
              <div>
                <Image
                  src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/female/${pokemon.id}.gif`}
                  alt={pokemon.name}
                  width={96}
                  height={96}
                />
                <p>{t(`pokemon.frontFemale`)}</p>
              </div>
            )}
            {pokemon.sprites.back_female && (
              <div>
                <Image
                  src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/back/female/${pokemon.id}.gif`}
                  alt={pokemon.name}
                  width={96}
                  height={96}
                />
                <p>{t(`pokemon.backFemale`)}</p>
              </div>
            )}
            <div>
              <Image
                src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/shiny/${pokemon.id}.gif`}
                alt={pokemon.name}
                width={96}
                height={96}
              />
              <p>{t(`pokemon.frontShiny`)}</p>
            </div>
            <div>
              <Image
                src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/back/shiny/${pokemon.id}.gif`}
                alt={pokemon.name}
                width={96}
                height={96}
              />
              <p>{t(`pokemon.backShiny`)}</p>
            </div>
            {pokemon.sprites.front_shiny_female && (
              <div>
                <Image
                  src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/shiny/female/${pokemon.id}.gif`}
                  alt={pokemon.name}
                  width={96}
                  height={96}
                />
                <p>{t(`pokemon.frontShinyFemale`)}</p>
              </div>
            )}
            {pokemon.sprites.back_shiny_female && (
              <div>
                <Image
                  src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/back/shiny/female/${pokemon.id}.gif`}
                  alt={pokemon.name}
                  width={96}
                  height={96}
                />
                <p>{t(`pokemon.backShinyFemale`)}</p>
              </div>
            )}
          </div>
        </section>
      )}
    </>
  );
}
