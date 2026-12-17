import { useTranslation } from '@/i18n';

function Offline() {
  const { t } = useTranslation();
  return (
    <main className="mainBig">
      <h2 className="h2">{t(`error.offline`)}</h2>
    </main>
  );
}

export default Offline;
