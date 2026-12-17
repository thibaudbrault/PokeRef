import { useTranslation } from '@/i18n';
import { Calculator, Heading } from '@/modules/types/calculator';

function TypeCalculatorPage() {
  const { t } = useTranslation();
  return (
    <>
      <Heading />
      <main className="mainBig">
        <h2 className="leftH2">{t(`nav.typeCalculator`)}</h2>
        <Calculator />
      </main>
    </>
  );
}

export default TypeCalculatorPage;
