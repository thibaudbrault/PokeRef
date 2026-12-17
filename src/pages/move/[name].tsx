import { useState } from 'react';

import { FaChevronLeft } from '@meronex/icons/fa';
import * as Tabs from '@radix-ui/react-tabs';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';

import { Button, Loader, QueryError, Separator } from '@/components';
import { Link } from '@/components/Link';
import { useNames, useTranslation } from '@/i18n';
import { Data, Heading, List, Nav, useFetchMove } from '@/modules/moves/move';
import styles from '@/modules/moves/move/Move.module.scss';

import type { PrefetchedProps } from '@/server/prefetch';

const LearnMethod = dynamic(() =>
  import(`@/utils`).then((res) => res.LearnMethod),
);

function MoveCard({ displayName }: PrefetchedProps) {
  const { t } = useTranslation();
  const names = useNames();
  const router = useRouter();
  const name = router.query.name as string;

  const [_learn, setLearn] = useState<string>(`level-up`);
  const [toggle, setToggle] = useState(0);
  const [version, setVersion] = useState(`sword-shield`);

  const { move, isPending, isError, pokemon, status, machine } =
    useFetchMove(name);

  if (isError) {
    return <QueryError page />;
  }

  if (isPending) {
    return <Loader page />;
  }

  return (
    <>
      <Heading name={name} displayName={displayName} />
      {move && (
        <main className={styles.main}>
          <h2 className="title">{displayName ?? names(`move`, move.name)}</h2>
          <p className="subtitle">
            {t(`common.generation`)}
            {` `}
            {move.generation.name.split(`-`)[1].toUpperCase()}
          </p>

          <Nav move={move} version={version} setVersion={setVersion} />

          <Data move={move} machine={machine} version={version} />

          <Separator />
          <Tabs.Root className="TabsRootSection" defaultValue={String(toggle)}>
            <LearnMethod setToggle={setToggle} setLearn={setLearn} />
            <Tabs.Content value={String(toggle)}>
              <List
                pokemon={pokemon}
                toggle={toggle}
                status={status}
                moveName={move.name}
                version={version}
              />
            </Tabs.Content>
          </Tabs.Root>

          <Button intent="back" size="fit" asChild>
            <Link href="/moves">
              <FaChevronLeft />
              {t(`common.back`, { page: t(`nav.moves`) })}
            </Link>
          </Button>
        </main>
      )}
    </>
  );
}

export default MoveCard;

export { getDetailStaticPaths as getStaticPaths } from '@/server/prefetch';
export { getMoveStaticProps as getStaticProps } from '@/server/prefetch';
