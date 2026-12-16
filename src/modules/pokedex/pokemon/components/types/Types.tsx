import Image from 'next/image';

import { Link } from '@/components/Link';
import { useTranslation } from '@/i18n';

import { Table } from './Table';
import styles from './Types.module.scss';

import type { IType } from '@/types';

type Props = {
  types: IType[];
};

export function Types({ types }: Props) {
  const { t } = useTranslation();
  return (
    <section className="section" id="types">
      <h3 className="h3">{t(`pokemon.typesRelations`)}</h3>
      <div className={styles.typesList}>
        {types.map((t) => (
          <div className="type" id={t.name} key={t.name}>
            <Link
              href={{
                pathname: `/type/[name]`,
                query: { name: t.name },
              }}
            >
              <Image
                src={`/images/types/${t.name}.png`}
                alt={t.name}
                width={30}
                height={30}
              />
              <span>{t.name}</span>
            </Link>
          </div>
        ))}
      </div>
      <div>
        <Table types={types} />
      </div>
      <p>
        <Link
          className="tLink"
          href={{
            pathname: `/type-calculator`,
            query: { types: types.map((t) => t.name).join(`,`) },
          }}
        >
          {t(`pokemon.openInCalculator`)}
        </Link>
      </p>
    </section>
  );
}
