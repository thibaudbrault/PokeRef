import { PageHead } from '@/components/PageHead';
import { useTranslation } from '@/i18n';

export function Heading() {
  const { t } = useTranslation();
  return (
    <PageHead
      title={t(`nav.abilities`)}
      description={t(`meta.abilities`)}
      path="/abilities"
    />
  );
}
