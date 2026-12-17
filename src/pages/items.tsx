import * as Tabs from '@radix-ui/react-tabs';

import { Loader, QueryError } from '@/components';
import { useUrlParam } from '@/hooks';
import { useTranslation } from '@/i18n';
import { Berries, Heading, Items, useItemsQuery } from '@/modules/items';

function ItemsPage() {
  const { t } = useTranslation();
  const { itemsStatus, berries, berriesStatus } = useItemsQuery();
  // The tab is in the URL (?tab=berries)
  const [tab, setTab] = useUrlParam(`tab`);
  const currentTab = tab === `berries` ? tab : `items`;

  if (itemsStatus === `error` || berriesStatus === `error`) {
    return <QueryError page />;
  }

  if (itemsStatus === `pending` || berriesStatus === `pending`) {
    return <Loader page />;
  }

  return (
    <>
      <Heading />
      <Tabs.Root
        asChild
        value={currentTab}
        onValueChange={(value) => setTab(value === `items` ? undefined : value)}
      >
        <main className="TabsRootMain">
          <Tabs.List className="TabsList" aria-label={t(`items.tabs`)}>
            <Tabs.Trigger value="items" className="TabsTrigger">
              {t(`items.items`)}
            </Tabs.Trigger>
            <Tabs.Trigger value="berries" className="TabsTrigger">
              {t(`items.berries`)}
            </Tabs.Trigger>
          </Tabs.List>
          <Tabs.Content className="TabsContent" value="items">
            <Items />
          </Tabs.Content>
          <Tabs.Content className="TabsContent" value="berries">
            <Berries berries={berries} />
          </Tabs.Content>
        </main>
      </Tabs.Root>
    </>
  );
}

export default ItemsPage;
