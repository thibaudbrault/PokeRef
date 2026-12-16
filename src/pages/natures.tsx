import { useTranslation } from '@/i18n';
import { Grid, Heading, List } from '@/modules/natures';
import styles from '@/modules/natures/Natures.module.scss';

function NaturesPage() {
  const { t } = useTranslation();
  return (
    <>
      <Heading />
      <main className="mainBig">
        <h2 className="leftH2">{t(`nav.natures`)}</h2>
        <p className={styles.intro}>{t(`natures.intro`)}</p>
        <Grid />
        <List />
      </main>
    </>
  );
}

export default NaturesPage;
