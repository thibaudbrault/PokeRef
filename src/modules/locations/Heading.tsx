import { PageHead } from '@/components/PageHead';
import { useTranslation } from '@/i18n';

export function Heading() {
  const { t } = useTranslation();
  return (
    <PageHead
      title={t(`nav.locations`)}
      description={t(`meta.locations`)}
      path="/locations"
    />
  );
}
