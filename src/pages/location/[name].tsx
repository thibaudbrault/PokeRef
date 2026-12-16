import { Fragment } from 'react';

import { FaChevronLeft } from '@meronex/icons/fa';
import { useRouter } from 'next/router';

import { Button, errorToast, GenNav, Loader } from '@/components';
import { Link } from '@/components/Link';
import { useGameLabel, useNames, useTranslation } from '@/i18n';
import { Area, Heading, useSwitchGame } from '@/modules/locations/location';
import styles from '@/modules/locations/Locations.module.scss';
import { getGame, removeDash } from '@/utils';

import type { PrefetchedProps } from '@/server/prefetch';
import type { ILocationArea } from '@/types';

function LocationCard({ displayName }: PrefetchedProps) {
  const { t, locale } = useTranslation();
  const names = useNames();
  const gameLabel = useGameLabel();
  const router = useRouter();
  const name = router.query.name as string;

  const {
    game,
    setGame,
    isPending,
    isError,
    error,
    location,
    areas,
    encounter,
    method,
  } = useSwitchGame(name);

  const gameOf = getGame(game);

  if (isError && error instanceof Error) {
    errorToast(error.message, `location`);
  }

  if (isPending) {
    return <Loader />;
  }

  return (
    <>
      <Heading name={name} displayName={displayName} />
      <main className="mainBig">
        <section className={styles.title}>
          <h2 className="title">
            {location &&
              locale !== `en` &&
              (displayName ?? names(`location`, location.name))}
            {location &&
              locale === `en` &&
              removeDash(location?.name).replace(
                /kanto|johto|hoenn|sinnoh|unova|kalos|alola|galar|hisui|paldea/g,
                ``,
              )}
          </h2>
          <h4 className="subtitle">
            {game &&
              `${names(`region`, location?.region.name ?? ``)} - ${gameOf ? gameLabel(gameOf) : removeDash(game)}`}
          </h4>
        </section>
        <GenNav game={game} setGame={setGame} />
        {areas.map((area: ILocationArea) => (
          <Fragment key={area.name}>
            <h3 className="h3">
              {removeDash(area.name)
                .replace(/kanto|johto|hoenn|sinnoh|unova|kalos|alola/, ``)
                .replace(/area/, ``)}
            </h3>
            <Area
              area={area}
              encounter={encounter}
              method={method}
              game={game}
            />
          </Fragment>
        ))}
        <Button intent="back" size="fit" asChild>
          <Link href="/locations">
            <FaChevronLeft />
            {t(`common.back`, { page: t(`nav.locations`) })}
          </Link>
        </Button>
      </main>
    </>
  );
}

export default LocationCard;

export { getDetailStaticPaths as getStaticPaths } from '@/server/prefetch';
export { getLocationStaticProps as getStaticProps } from '@/server/prefetch';
