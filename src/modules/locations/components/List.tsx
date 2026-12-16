import { Fragment } from 'react';

import { Link } from '@/components/Link';
import { useNames, useTranslation } from '@/i18n';
import styles from '@/modules/locations/Locations.module.scss';
import { regionNames, removeDash } from '@/utils';

import type { IRegion } from '@/types';

type Props = {
  location: string | null;
  locations?: IRegion[];
};

export function List({ location, locations }: Props) {
  const { t } = useTranslation();
  const names = useNames();
  return (
    <section>
      {locations?.map(
        (l) =>
          l.name === location && (
            <Fragment key={l.name}>
              <ul className={styles.list}>
                {l.locations
                  .sort((a, b) => a.name.localeCompare(b.name))
                  ?.map((ll) => (
                    <li key={ll.name}>
                      <Link
                        href={{
                          pathname: `/location/[name]`,
                          query: { name: ll.name },
                        }}
                        key={ll.name}
                      >
                        {removeDash(ll.name).replace(
                          new RegExp(regionNames.join(`|`), `g`),
                          ``,
                        )}
                      </Link>
                    </li>
                  ))}
              </ul>
              <span className={styles.placeholder}>
                {t(`locations.noData`, { region: names(`region`, location) })}
              </span>
            </Fragment>
          ),
      )}
    </section>
  );
}
