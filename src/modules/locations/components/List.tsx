import { Fragment } from 'react';

import { Link } from '@/components/Link';
import styles from '@/modules/locations/Locations.module.scss';
import { capitalize, removeDash } from '@/utils';

import type { IRegion } from '@/types';

type Props = {
  location: string | null;
  locations?: IRegion[];
};

export function List({ location, locations }: Props) {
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
                          /kanto|johto|hoenn|sinnoh|unova|kalos|alola|galar|hisui|paldea/g,
                          ``,
                        )}
                      </Link>
                    </li>
                  ))}
              </ul>
              <span className={styles.placeholder}>
                No data for {capitalize(location)}
              </span>
            </Fragment>
          ),
      )}
    </section>
  );
}
