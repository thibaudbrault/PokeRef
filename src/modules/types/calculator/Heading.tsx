import { PageHead } from '@/components/PageHead';
import { useTranslation } from '@/i18n';

export function Heading() {
  const { t } = useTranslation();
  return (
    <PageHead
      title={t(`nav.typeCalculator`)}
      description={t(`meta.typeCalculator`)}
      path="/type-calculator"
    />
  );
}
