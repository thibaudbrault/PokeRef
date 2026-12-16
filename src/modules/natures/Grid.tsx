import { useNames, useTranslation } from '@/i18n';
import { natures, STAT_NAMES } from '@/utils';

import styles from './Natures.module.scss';

// The natures by the stat they raise (rows) and the stat they lower
// (columns). The neutral natures are on the diagonal.
export function Grid() {
  const { t } = useTranslation();
  const names = useNames();

  return (
    <div
      className="tableContainer"
      tabIndex={0}
      role="region"
      aria-label={t(`natures.grid`)}
    >
      <table className={styles.grid}>
        <caption>{t(`natures.gridCaption`)}</caption>
        <thead>
          <tr>
            <td />
            {STAT_NAMES.map((stat) => (
              <th key={stat} scope="col">
                −{t(`stat.${stat}`)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {STAT_NAMES.map((increased) => (
            <tr key={increased}>
              <th scope="row">+{t(`stat.${increased}`)}</th>
              {STAT_NAMES.map((decreased) => {
                const nature = natures.find(
                  (n) => n.increased === increased && n.decreased === decreased,
                );
                return (
                  <td
                    key={decreased}
                    className={
                      increased === decreased ? styles.neutral : undefined
                    }
                  >
                    {nature && names(`nature`, nature.name)}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
