import { useRef } from 'react';

import { FaChevronLeft } from '@meronex/icons/fa';
import { HiOutlineSpeakerphone } from '@meronex/icons/hi';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';

import {
  Button,
  FavoriteButton,
  LazySection,
  Loader,
  QueryError,
  Separator,
  SmallLoader,
} from '@/components';
import { Link } from '@/components/Link';
import { useUrlParam } from '@/hooks';
import { pickLocalized, useNames, useTranslation } from '@/i18n';
// Imported one by one: the barrel of the module also exports the sections
// that are loaded on demand
import { Content } from '@/modules/pokedex/pokemon/components/content';
import { Data } from '@/modules/pokedex/pokemon/components/data';
import { Evolution } from '@/modules/pokedex/pokemon/components/evolution';
import { Info } from '@/modules/pokedex/pokemon/components/info';
import { Nav } from '@/modules/pokedex/pokemon/components/nav';
import { Stats } from '@/modules/pokedex/pokemon/components/stats';
import { Types } from '@/modules/pokedex/pokemon/components/types';
import { Heading } from '@/modules/pokedex/pokemon/Heading';
import { useFetchPokemon } from '@/modules/pokedex/pokemon/hooks/useFetchPokemon';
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

// The sections at the bottom of the page: their code (and their data) is
// loaded when the visitor scrolls to them
const loading = () => <SmallLoader />;
const Moves = dynamic(
  () =>
    import(`@/modules/pokedex/pokemon/components/moves`).then((m) => m.Moves),
  { loading },
);
const Locations = dynamic(
  () =>
    import(`@/modules/pokedex/pokemon/components/locations`).then(
      (m) => m.Locations,
    ),
  { loading },
);
const Forms = dynamic(
  () =>
    import(`@/modules/pokedex/pokemon/components/forms`).then((m) => m.Forms),
  { loading },
);
const Competitive = dynamic(
  () =>
    import(`@/modules/pokedex/pokemon/components/competitive`).then(
      (m) => m.Competitive,
    ),
  { loading },
);
const Sprites = dynamic(
  () =>
    import(`@/modules/pokedex/pokemon/components/sprites`).then(
      (m) => m.Sprites,
    ),
  { loading },
);
const Cards = dynamic(
  () =>
    import(`@/modules/pokedex/pokemon/components/cards`).then((m) => m.Cards),
  { loading },
);

function PokemonCard({ displayName }: PrefetchedProps) {
  const { t, locale } = useTranslation();
  const names = useNames();
  const router = useRouter();
  const name = router.query.name as string;

  const { pokemonId, pokemon, species, evolution } = useFetchPokemon(name);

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

  if (pokemon.status === `error`) {
    return <QueryError page />;
  }

  if (
    pokemon.isPending ||
    // These queries are disabled for alternative forms: only wait for them
    // while they are actually fetching
    species.isLoading ||
    evolution.isLoading
  ) {
    return <Loader page />;
  }

  // The request failed: the error toast is already displayed
  if (!pokemon.data) {
    return null;
  }

  const pokemonData = pokemon.data;
  const pokemonLabel =
    locale === `en`
      ? removeLongName(removeDash(name))
      : (displayName ?? names(`pokemon`, name));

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
              <h2 className="title">{pokemonLabel}</h2>
            )}
            <FavoriteButton name={name} label={pokemonLabel} />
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
            <p className="subtitle">
              {removeDash(species.data?.generation?.name)}
            </p>
          )}
          <div className={styles.actions}>
            <Link
              href={{ pathname: `/compare`, query: { pokemon: name } }}
              className="tLink"
            >
              {t(`compare.withOthers`)}
            </Link>
            <Link
              href={{ pathname: `/team`, query: { add: name } }}
              className="tLink"
            >
              {t(`team.add`)}
            </Link>
          </div>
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

        <Types types={pokemonData.types.map((pt) => pt.type)} />

        <Separator />

        {version && (
          <>
            <LazySection id="moves">
              <Moves version={version} name={name} />
            </LazySection>
            <Separator />
          </>
        )}

        {game && (
          <>
            <LazySection id="locations">
              <Locations name={name} game={game.name} />
            </LazySection>
            <Separator />
          </>
        )}

        {pokemonData.forms.length > 1 && (
          <>
            <LazySection id="forms">
              <Forms pokemon={pokemonData} />
            </LazySection>
            <Separator />
          </>
        )}

        {format && (
          <>
            <LazySection id="competitive">
              <Competitive format={format} name={name} />
            </LazySection>
            <Separator />
          </>
        )}

        <LazySection id="sprites">
          <Sprites pokemon={pokemonData} />
        </LazySection>

        <Separator />

        <LazySection id="cards">
          <Cards name={name} />
        </LazySection>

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
