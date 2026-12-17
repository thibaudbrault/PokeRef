import { useTranslation } from '@/i18n';
import { Heading, Team } from '@/modules/team';
import styles from '@/modules/team/Team.module.scss';

function TeamPage() {
  const { t } = useTranslation();
  return (
    <>
      <Heading />
      <main className="mainBig">
        <h2 className="leftH2">{t(`nav.team`)}</h2>
        <p className={styles.intro}>{t(`team.intro`)}</p>
        <Team />
      </main>
    </>
  );
}

export default TeamPage;
