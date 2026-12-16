import * as Tabs from '@radix-ui/react-tabs';

import { Loader, errorToast } from '@/components';
import { useUrlParam } from '@/hooks';
import { useTranslation } from '@/i18n';
import { Heading, Moves, Stats, Status, useMovesQuery } from '@/modules/moves';

function MovesPage() {
  const { t } = useTranslation();
  const { movesStatus, status, stats } = useMovesQuery();
  // The tab is in the URL (?tab=status)
  const [tab, setTab] = useUrlParam(`tab`);
  const currentTab = tab === `status` || tab === `stats` ? tab : `moves`;

  if (
    movesStatus === `error` ||
    status.status === `error` ||
    stats.status === `error`
  ) {
    errorToast(undefined, `move`);
  }

  if (
    movesStatus === `pending` ||
    status.status === `pending` ||
    stats.status === `pending`
  ) {
    return <Loader />;
  }

  return (
    <>
      <Heading />
      <Tabs.Root
        className="TabsRootMain"
        value={currentTab}
        onValueChange={(value) => setTab(value === `moves` ? undefined : value)}
      >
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
          <Status status={status.data} />
        </Tabs.Content>
        <Tabs.Content className="TabsContent" value="stats">
          <Stats stats={stats.data} />
        </Tabs.Content>
      </Tabs.Root>
    </>
  );
}

export default MovesPage;
