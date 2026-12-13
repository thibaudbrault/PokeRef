import { useRef, useState } from 'react';

import { FaChevronLeft } from '@meronex/icons/fa';
import { HiOutlineSpeakerphone } from '@meronex/icons/hi';
import { useRouter } from 'next/router';

import { Button, Loader, Separator, errorToast } from '@/components';
import { Link } from '@/components/Link';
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
import { pokemonFilters, removeDash, removeLongName } from '@/utils';

type GameSelection = {
  game: string;
  version: string;
  format: string;
};

function PokemonCard() {
  const router = useRouter();
  const name = router.query.name as string;

  const { pokemonId, pokemon, species, types, location, evolution, cards } =
    useFetchPokemon(name);

  // The game selected by the user, tied to the pokemon it was selected for
  const [userSelection, setUserSelection] = useState<
    ({ pokemonId: number | null } & Partial<GameSelection>) | null
  >(null);

  // By default, the game, version and format depend on the id of the pokemon
  const defaultSelection: GameSelection = (pokemonId &&
    pokemonFilters.find((p) => pokemonId > p.min && pokemonId < p.max)) || {
    game: ``,
    version: ``,
    format: ``,
  };
  const { game, version, format } = {
    ...defaultSelection,
    ...(userSelection?.pokemonId === pokemonId ? userSelection : {}),
  };

  const select = (key: keyof GameSelection) => (value: string) => {
    setUserSelection((prev) => ({
      ...(prev?.pokemonId === pokemonId ? prev : {}),
      pokemonId,
      [key]: value,
    }));
  };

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
    const flavorText = species.data?.flavor_text_entries.find(
      (sf: IFlavorText) => sf.language.name === `en`,
    );
    // Game texts contain line breaks and form feeds
    return (
      flavorText?.flavor_text.replace(/\s+/g, ` `) ??
      `Find every details about ${name}`
    );
  };

  return (
    <>
      <Heading name={name} description={getSeoDesc()} />
      <main className="mainBig">
        <section className={styles.section}>
          <div className={styles.name}>
            {pokemonData.name.includes(`mega`) ? (
              <h2 className="title">
                {removeDash(pokemonData.name).split(` `).reverse().join(` `)}
              </h2>
            ) : (
              <h2 className="title">{removeLongName(removeDash(name))}</h2>
            )}
            {pokemonData.id < 722 && (
              <div>
                <button onClick={play}>
                  <HiOutlineSpeakerphone />
                </button>
                <audio
                  ref={audioRef}
                  src={`https://raw.githubusercontent.com/thibaudbrault/pokeref_medias/main/cries/${pokemonData.id}.ogg`}
                />
              </div>
            )}
          </div>
          {species.data && (
            <h4 className="subtitle">
              {removeDash(species.data?.generation?.name)}
            </h4>
          )}
        </section>

        <Nav
          pokemonId={pokemonData.id}
          game={game}
          setGame={select(`game`)}
          setVersion={select(`version`)}
          setFormat={select(`format`)}
        />

        <Content hasForm={pokemonData.forms.length > 1} />

        <Data pokemon={pokemonData} species={species.data} game={game} />

        <Separator />

        {evolution.data && <Evolution evolution={evolution.data} name={name} />}

        <Separator />

        {pokemonId && pokemonId < 10000 && species.data && (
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
            <Locations location={location.data ?? []} game={game} />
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
            Back to Pokédex
          </Link>
        </Button>
      </main>
    </>
  );
}

export default PokemonCard;

export { getDetailStaticPaths as getStaticPaths } from '@/server/prefetch';
export { getPokemonStaticProps as getStaticProps } from '@/server/prefetch';
