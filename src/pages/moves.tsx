import type { ReactNode } from 'react';

import * as Tabs from '@radix-ui/react-tabs';

import { Loader, QueryError, SmallLoader } from '@/components';
import { useUrlParam } from '@/hooks';
import { useTranslation } from '@/i18n';
import { Heading, Moves, Stats, Status, useMovesQuery } from '@/modules/moves';

function MovesPage() {
  const { t } = useTranslation();
  // The tab is in the URL (?tab=status)
  const [tab, setTab] = useUrlParam(`tab`);
  const currentTab = tab === `status` || tab === `stats` ? tab : `moves`;
  const { movesStatus, status, stats } = useMovesQuery(currentTab);

  if (movesStatus === `error`) {
    return <QueryError page />;
  }

  if (movesStatus === `pending`) {
    return <Loader page />;
  }

  // The content of a tab that loads when it is opened
  const tabContent = (
    query: typeof status | typeof stats,
    content: ReactNode,
  ) =>
    query.isError ? (
      <QueryError />
    ) : query.isPending ? (
      <SmallLoader />
    ) : (
      content
    );

  return (
    <>
      <Heading />
      <Tabs.Root
        asChild
        value={currentTab}
        onValueChange={(value) => setTab(value === `moves` ? undefined : value)}
      >
        <main className="TabsRootMain">
          <Tabs.List className="TabsList" aria-label={t(`moves.tabs`)}>
            <Tabs.Trigger value="moves" className="TabsTrigger">
              {t(`moves.moves`)}
            </Tabs.Trigger>
            <Tabs.Trigger value="status" className="TabsTrigger">
              {t(`moves.status`)}
            </Tabs.Trigger>
            <Tabs.Trigger value="stats" className="TabsTrigger">
              {t(`moves.stats`)}
            </Tabs.Trigger>
          </Tabs.List>
          <Tabs.Content className="TabsContent" value="moves">
            <Moves />
          </Tabs.Content>
          <Tabs.Content className="TabsContent" value="status">
            {tabContent(status, <Status status={status.data} />)}
          </Tabs.Content>
          <Tabs.Content className="TabsContent" value="stats">
            {tabContent(stats, <Stats stats={stats.data} />)}
          </Tabs.Content>
        </main>
      </Tabs.Root>
    </>
  );
}

export default MovesPage;
