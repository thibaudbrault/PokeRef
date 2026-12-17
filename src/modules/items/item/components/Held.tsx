import { Link } from '@/components/Link';
import { useNames, useTranslation } from '@/i18n';

import type { IItem, IItemHolderPokemon } from '@/types';

type Props = {
  item?: IItem;
};

export function Held({ item }: Props) {
  const { t } = useTranslation();
  const names = useNames();
  return (
    <>
      {item?.held_by_pokemon.length !== 0 && (
        <p className="held">
          <span>{t(`item.heldBy`)}</span>
          {item?.held_by_pokemon?.map((ih: IItemHolderPokemon) => (
            <Link
              href={{
                pathname: `/pokemon/[name]`,
                query: { name: ih.pokemon.name },
              }}
              key={ih.pokemon.name}
            >
              {names(`pokemon`, ih.pokemon.name)}
            </Link>
          ))}
        </p>
      )}
    </>
  );
}
