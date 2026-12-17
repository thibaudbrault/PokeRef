import Image from 'next/image';

import { Link } from '@/components/Link';
import { useNames } from '@/i18n';

import styles from '../Types.module.scss';

import type { IType } from '@/types';

type Props = {
  types?: IType[];
};

export function List({ types }: Props) {
  const names = useNames();
  return (
    <>
      {types?.map((t: IType) => (
        <li key={t.name}>
          <div className={`${styles.type} type`} id={t.name}>
            <Link
              href={{ pathname: `/type/[name]`, query: { name: t?.name } }}
              key={t.name}
            >
              <Image
                src={`/images/types/${t.name}.png`}
                alt={names(`type`, t.name)}
                width={50}
                height={50}
              />
              <h2>{names(`type`, t.name)}</h2>
            </Link>
          </div>
        </li>
      ))}
    </>
  );
}
