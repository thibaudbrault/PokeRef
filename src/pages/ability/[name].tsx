import { FaChevronLeft } from '@meronex/icons/fa';
import { useRouter } from 'next/router';

import { Button, Loader, Separator, errorToast } from '@/components';
import { Link } from '@/components/Link';
import { useNames, useTranslation } from '@/i18n';
import {
  Description,
  Heading,
  Table,
  useFilterAbility,
} from '@/modules/abilities/ability';
import styles from '@/modules/abilities/ability/Ability.module.scss';
import { removeDash } from '@/utils';

import type { PrefetchedProps } from '@/server/prefetch';

function Ability({ displayName }: PrefetchedProps) {
  const { t } = useTranslation();
  const names = useNames();
  const overworld = `Overworld`;

  const router = useRouter();
  const name = router.query.name as string;

  const {
    isPending,
    isError,
    error,
    ability,
    pokemon,
    filterEffect,
    filterOverworld,
    filterDesc,
  } = useFilterAbility(name);

  if (isError && error instanceof Error) {
    errorToast(error.message, `ability`);
  }

  if (isPending) {
    return <Loader />;
  }

  return (
    <>
      <Heading name={name} displayName={displayName} />
      <main className="mainBig">
        <h2 className="title">
          {displayName ?? (ability && names(`ability`, ability.name))}
        </h2>
        <h4 className="subtitle">
          {ability && removeDash(ability?.generation?.name)}
        </h4>

        <section className={styles.section}>
          <div className={styles.effect}>
            <h3 className="h3">{t(`ability.effect`)}</h3>
            <p>{filterEffect?.effect}</p>
          </div>
          {filterOverworld && (
            <div className={styles.effect}>
              <h4 className="h4">{t(`ability.overworld`)}</h4>
              <p>
                {filterOverworld?.effect
                  .slice(filterOverworld.effect.indexOf(overworld))
                  .replace(`Overworld:`, ``)}
              </p>
            </div>
          )}
        </section>
        <Description filterDesc={filterDesc} />
        <Separator />
        <section className={styles.section}>
          <h3 className="h3">
            Pokemon with{` `}
            <span className="capitalize">
              {ability && names(`ability`, ability.name)}
            </span>
          </h3>
          <Table ability={ability} pokemon={pokemon} />
        </section>
        <Button intent="back" size="fit" asChild>
          <Link href="/abilities">
            <FaChevronLeft />
            {t(`common.back`, { page: t(`nav.abilities`) })}
          </Link>
        </Button>
      </main>
    </>
  );
}

export default Ability;

export { getDetailStaticPaths as getStaticPaths } from '@/server/prefetch';
export { getAbilityStaticProps as getStaticProps } from '@/server/prefetch';
