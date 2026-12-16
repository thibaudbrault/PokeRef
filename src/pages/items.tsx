import * as Tabs from '@radix-ui/react-tabs';

import { Loader, errorToast } from '@/components';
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
    errorToast(undefined, `item`);
  }

  if (itemsStatus === `pending` || berriesStatus === `pending`) {
    return <Loader />;
  }

  return (
    <>
      <Heading />
      <Tabs.Root
        className="TabsRootMain"
        value={currentTab}
        onValueChange={(value) => setTab(value === `items` ? undefined : value)}
      >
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
      </Tabs.Root>
    </>
  );
}

export default ItemsPage;
