import { useRef } from 'react';

import { FaChevronLeft } from '@meronex/icons/fa';
import { HiOutlineSpeakerphone } from '@meronex/icons/hi';
import { useRouter } from 'next/router';

import { Button, Loader, Separator, errorToast } from '@/components';
import { Link } from '@/components/Link';
import { useUrlParam } from '@/hooks';
import { pickLocalized, useNames, useTranslation } from '@/i18n';
import {
  Cards,
  Competitive,
  Content,
  Data,
  Evolution,
  Forms,
  Heading,
  Info,
  Locations,
  Moves,
  Nav,
  Sprites,
  Stats,
  Types,
  useFetchPokemon,
} from '@/modules/pokedex/pokemon';
import styles from '@/modules/pokedex/pokemon/Pokemon.module.scss';
import { IFlavorText } from '@/types';
import {
  getAvailableGames,
  getDefaultGame,
  getGenerationOfGame,
  getSpeciesId,
  removeDash,
  removeLongName,
  FORM_ID_START,
} from '@/utils';

import type { PrefetchedProps } from '@/server/prefetch';

function PokemonCard({ displayName }: PrefetchedProps) {
  const { t, locale } = useTranslation();
  const names = useNames();
  const router = useRouter();
  const name = router.query.name as string;

  const { pokemonId, pokemon, species, types, location, evolution, cards } =
    useFetchPokemon(name);

  const [gameParam, setGame] = useUrlParam(`game`);

  // The games where the Pokémon can be found, and the one displayed: the one
  // in the URL (?game=red) if the Pokémon is in it, otherwise a default one
  const speciesId = pokemon.data ? getSpeciesId(pokemon.data.species.url) : 0;
  const games = pokemon.data
    ? getAvailableGames(speciesId, pokemon.data.version_groups ?? [])
    : [];
  const game =
    games.find((g) => g.name === gameParam) ?? getDefaultGame(speciesId, games);
  const version = game?.versionGroup ?? ``;
  const format = game ? (getGenerationOfGame(game.name)?.value ?? ``) : ``;

  const audioRef = useRef<HTMLAudioElement>(null);
  const play = () => {
    if (audioRef.current) {
      audioRef.current.play();
    } else {
      console.error(`Error playing audio`);
    }
  };

  if (
    pokemon.status === `error` ||
    types.status === `error` ||
    location.status === `error`
  ) {
    errorToast(undefined, `pokemon`);
  }

  if (
    pokemon.isPending ||
    location.isPending ||
    // These queries are disabled for alternative forms: only wait for them
    // while they are actually fetching
    types.isLoading ||
    species.isLoading ||
    evolution.isLoading
  ) {
    return <Loader />;
  }

  // The request failed: the error toast is already displayed
  if (!pokemon.data) {
    return null;
  }

  const pokemonData = pokemon.data;

  const getSeoDesc = () => {
    const flavorText = pickLocalized<IFlavorText>(
      species.data?.flavor_text_entries,
      locale,
    );
    // Game texts contain line breaks and form feeds
    return (
      flavorText?.flavor_text.replace(/\s+/g, ` `) ??
      `Find every details about ${name}`
    );
  };

  return (
    <>
      <Heading
        name={name}
        displayName={displayName}
        description={getSeoDesc()}
      />
      <main className="mainBig">
        <section className={styles.section}>
          <div className={styles.name}>
            {pokemonData.name.includes(`mega`) ? (
              <h2 className="title">
                {removeDash(pokemonData.name).split(` `).reverse().join(` `)}
              </h2>
            ) : (
              <h2 className="title">
                {locale === `en`
                  ? removeLongName(removeDash(name))
                  : (displayName ?? names(`pokemon`, name))}
              </h2>
            )}
            {pokemonData.cries?.latest && (
              <div>
                <button onClick={play} aria-label={t(`pokemon.playCry`)}>
                  <HiOutlineSpeakerphone />
                </button>
                <audio ref={audioRef} src={pokemonData.cries.latest} />
              </div>
            )}
          </div>
          {species.data && (
            <h4 className="subtitle">
              {removeDash(species.data?.generation?.name)}
            </h4>
          )}
        </section>

        <Nav games={games} game={game} setGame={setGame} />

        <Content hasForm={pokemonData.forms.length > 1} />

        <Data
          pokemon={pokemonData}
          species={species.data}
          game={game?.name ?? ``}
        />

        <Separator />

        {evolution.data && <Evolution evolution={evolution.data} name={name} />}

        <Separator />

        {pokemonId && pokemonId < FORM_ID_START && species.data && (
          <Info
            pokemon={pokemonData}
            species={species.data}
            evolution={evolution.data}
          />
        )}

        <Separator />

        <Stats pokemon={pokemonData} />

        <Separator />

        {types.data && (
          <>
            <Types types={types.data} />
            <Separator />
          </>
        )}

        {version && (
          <>
            <Moves version={version} name={name} />
            <Separator />
          </>
        )}

        {game && (
          <>
            <Locations location={location.data ?? []} game={game.name} />
            <Separator />
          </>
        )}

        {pokemonData.forms.length > 1 && (
          <>
            <Forms pokemon={pokemonData} />
            <Separator />
          </>
        )}

        {format && (
          <>
            <Competitive format={format} name={name} />
            <Separator />
          </>
        )}

        <Sprites pokemon={pokemonData} />

        <Separator />

        {cards.data && <Cards cards={cards.data} />}

        <Button intent="back" size="fit" asChild>
          <Link href="/">
            <FaChevronLeft />
            {t(`pokemon.backToPokedex`)}
          </Link>
        </Button>
      </main>
    </>
  );
}

export default PokemonCard;

export { getDetailStaticPaths as getStaticPaths } from '@/server/prefetch';
export { getPokemonStaticProps as getStaticProps } from '@/server/prefetch';
