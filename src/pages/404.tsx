import Image from 'next/image';

import { useTranslation } from '@/i18n';
import styles from '@/modules/404/NotFound.module.scss';

function NotFound() {
  const { t } = useTranslation();
  return (
    <main className={styles.main}>
      <Image
        className={styles.image}
        src={`/MissingNo.png`}
        alt="MissingNo"
        width={150}
        height={150}
      />
      <p className={styles.text}>{t(`error.oops`)}</p>
      <p className={styles.text}>{t(`error.notFound`)}</p>
      <p className={styles.text}>{t(`error.notFoundHelp`)}</p>
    </main>
  );
}

export default NotFound;
