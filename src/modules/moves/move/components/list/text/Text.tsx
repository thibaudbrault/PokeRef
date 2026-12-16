import { useTranslation } from '@/i18n';
import { versionGroupLabel } from '@/utils/games';

import styles from '../../../Move.module.scss';

type Props = {
  version: string;
};

export const LevelMoveText = ({ version }: Props) => {
  const { t } = useTranslation();
  return (
    <>
      <h3 className="h3">{t(`move.learnedLevel`)}</h3>
      {` `}
      <p className={styles.text}>
        {t(`move.textLevel`, { version: versionGroupLabel(version) })}
      </p>
    </>
  );
};
export const MachinesMoveText = ({ version }: Props) => {
  const { t } = useTranslation();
  return (
    <>
      <h3 className="h3">{t(`move.learnedMachine`)}</h3>
      {` `}
      <p className={styles.text}>
        {t(`move.textMachine`, { version: versionGroupLabel(version) })}
      </p>
    </>
  );
};

export const BreedingMoveText = ({ version }: Props) => {
  const { t } = useTranslation();
  return (
    <>
      <h3 className="h3">{t(`move.learnedEgg`)}</h3>
      {` `}
      <p className={styles.text}>
        {t(`move.textEgg`, { version: versionGroupLabel(version) })}
      </p>
    </>
  );
};

export const TutorMoveText = ({ version }: Props) => {
  const { t } = useTranslation();
  return (
    <>
      <h3 className="h3">{t(`move.learnedTutor`)}</h3>
      {` `}
      <p className={styles.text}>
        {t(`move.textTutor`, { version: versionGroupLabel(version) })}
      </p>
    </>
  );
};

export const EvolvingMoveText = ({ version }: Props) => {
  const { t } = useTranslation();
  return (
    <>
      <h3 className="h3">{t(`move.learnedEvolving`)}</h3>
      {` `}
      <p className={styles.text}>
        {t(`move.textEvolving`, { version: versionGroupLabel(version) })}
      </p>
    </>
  );
};
