import Image from 'next/image';

import { useTranslation } from '@/i18n';

import styles from './Loader.module.scss';

export function Loader() {
  const { t } = useTranslation();
  return (
    <div className={styles.loading}>
      <Image
        src={`/pokeball.svg`}
        alt={t(`common.loading`)}
        width={192}
        height={192}
      />
    </div>
  );
}

export function SmallLoader() {
  const { t } = useTranslation();
  return (
    <div className={styles.smallLoading}>
      <Image
        src={`/pokeball.svg`}
        alt={t(`common.loading`)}
        width={48}
        height={48}
      />
    </div>
  );
}
