import { useTranslation } from '@/i18n';

import { Button } from '../Button';
import styles from './SectionState.module.scss';

type Props = {
  // The message: there is nothing to show, or the data could not be loaded
  message: string;
  // Shown with a "Try again" button when the data could not be loaded
  onRetry?: () => void;
};

// What a section shows instead of its content when it has none, or when the
// service it loads its data from does not answer
export function SectionState({ message, onRetry }: Props) {
  const { t } = useTranslation();
  return (
    <div className={styles.state} role={onRetry ? `alert` : undefined}>
      <p>{message}</p>
      {onRetry && (
        <Button size="fit" intent="secondary" onClick={onRetry}>
          {t(`error.retry`)}
        </Button>
      )}
    </div>
  );
}
