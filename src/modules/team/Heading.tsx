import { PageHead } from '@/components/PageHead';
import { useTranslation } from '@/i18n';

export function Heading() {
  const { t } = useTranslation();
  return (
    <PageHead title={t(`nav.team`)} description={t(`meta.team`)} path="/team" />
  );
}
