import { Link } from '@/components/Link';
import { useNames } from '@/i18n';

import styles from './Calculator.module.scss';

type Group = {
  label: string;
  types: string[];
};

type Props = {
  title: string;
  groups: Group[];
};

// Types grouped by multiplier, each linking to its type page
export function Results({ title, groups }: Props) {
  const names = useNames();
  return (
    <section className={styles.results} aria-live="polite">
      <h3 className="h3">{title}</h3>
      <dl>
        {groups
          .filter((group) => group.types.length > 0)
          .map((group) => (
            <div key={group.label} className={styles.group}>
              <dt>{group.label}</dt>
              <dd>
                <ul>
                  {group.types.map((type) => (
                    <li key={type}>
                      <Link
                        className={`${styles.badge} type`}
                        data-type={type}
                        href={{
                          pathname: `/type/[name]`,
                          query: { name: type },
                        }}
                      >
                        {names(`type`, type)}
                      </Link>
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
      </dl>
    </section>
  );
}
