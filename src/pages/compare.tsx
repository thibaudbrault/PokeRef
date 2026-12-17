import { useTranslation } from '@/i18n';
import { Compare, Heading } from '@/modules/compare';
import styles from '@/modules/compare/Compare.module.scss';

function ComparePage() {
  const { t } = useTranslation();
  return (
    <>
      <Heading />
      <main className="mainBig">
        <h2 className="leftH2">{t(`nav.compare`)}</h2>
        <p className={styles.intro}>{t(`compare.intro`)}</p>
        <Compare />
      </main>
    </>
  );
}

export default ComparePage;
