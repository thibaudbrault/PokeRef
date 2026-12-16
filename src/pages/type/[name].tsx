import { FaChevronLeft } from '@meronex/icons/fa';
import * as Tabs from '@radix-ui/react-tabs';
import Image from 'next/image';
import { useRouter } from 'next/router';

import { Button, Loader, Separator, errorToast } from '@/components';
import { Link } from '@/components/Link';
import { useNames, useTranslation } from '@/i18n';
import {
  Damage,
  Heading,
  Pokemon,
  Moves,
  useTypeQuery,
} from '@/modules/types/type';
import styles from '@/modules/types/type/Type.module.scss';

import type { PrefetchedProps } from '@/server/prefetch';

function TypeCard({ displayName }: PrefetchedProps) {
  const { t } = useTranslation();
  const names = useNames();
  const router = useRouter();
  const name = router.query.name as string;

  const { type, pokemon, moves, isPending, isError, error } =
    useTypeQuery(name);

  if (isError && error instanceof Error) {
    errorToast(error.message, `type`);
  }

  if (isPending) {
    return <Loader />;
  }

  return (
    <>
      <Heading name={name} displayName={displayName} />
      <main className="mainBig">
        <div className={styles.title}>
          <Image
            src={`/images/types/${name}.png`}
            alt=""
            width={96}
            height={96}
          />
          <h2 className="title">
            {displayName ?? names(`type`, type?.name ?? name)}
          </h2>
        </div>
        <Damage type={type} />
        <Separator />
        <Tabs.Root className="TabsRootSection" defaultValue="tab1">
          <Tabs.List className="TabsList" aria-label={t(`type.tabs`)}>
            <Tabs.Trigger value="tab1" className="TabsTrigger">
              {t(`table.pokemon`)}
            </Tabs.Trigger>
            <Tabs.Trigger value="tab2" className="TabsTrigger">
              {t(`table.moves`)}
            </Tabs.Trigger>
          </Tabs.List>
          <Tabs.Content value="tab1">
            <Pokemon typeName={type?.name} pokemon={pokemon} />
          </Tabs.Content>
          <Tabs.Content value="tab2">
            <Moves type={type} moves={moves} />
          </Tabs.Content>
        </Tabs.Root>
        <Button intent="back" size="fit" asChild>
          <Link href="/types">
            <FaChevronLeft />
            {t(`common.back`, { page: t(`nav.types`) })}
          </Link>
        </Button>
      </main>
    </>
  );
}

export default TypeCard;

export { getDetailStaticPaths as getStaticPaths } from '@/server/prefetch';
export { getTypeStaticProps as getStaticProps } from '@/server/prefetch';
