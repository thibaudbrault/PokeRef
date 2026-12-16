import { Link } from '@/components/Link';
import { useNames } from '@/i18n';

import type { IPokemon } from '@/types';

type Props = {
  p: IPokemon;
};

export function Types({ p }: Props) {
  const names = useNames();
  return (
    <>
      {p.types?.map((pt) => (
        <div key={pt.type.name} className="type" id={pt.type.name}>
          <Link
            href={{
              pathname: `/type/[name]`,
              query: { name: pt.type.name },
            }}
          >
            <span>{names(`type`, pt.type.name)}</span>
          </Link>
        </div>
      ))}
    </>
  );
}
