import Image from 'next/image';

import { useTranslation } from '@/i18n';

import styles from './Loader.module.scss';

type Props = {
  // The whole page is loading: the loader is its main content
  page?: boolean;
};

export function Loader({ page }: Props) {
  const { t } = useTranslation();
  const loader = (
    <div className={styles.loading}>
      <Image
        src={`/pokeball.svg`}
        alt={t(`common.loading`)}
        width={192}
        height={192}
      />
    </div>
  );
  return page ? <main aria-busy="true">{loader}</main> : loader;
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
