import { useState } from 'react';

import * as Label from '@radix-ui/react-label';
import Fuse, { FuseResult } from 'fuse.js';

import { Input } from '@/components';
import { Link } from '@/components/Link';
import { useNames, useTranslation } from '@/i18n';

import type { IAbility } from '@/types';

type Props = {
  abilities?: IAbility[];
};

export function Search({ abilities }: Props) {
  const { t } = useTranslation();
  const names = useNames();
  const [searchRes, setSearchRes] = useState<FuseResult<IAbility>[]>([]);
  const [searchText, setSearchText] = useState(``);

  const searchAbilities = (text: string) => {
    if (abilities) {
      const fuse = new Fuse(abilities, {
        keys: [`name`],
        includeMatches: true,
      });
      setSearchText(text);
      setSearchRes(fuse.search(text).slice(0, 5));
    }
  };

  return (
    <div className="search">
      <Label.Root htmlFor="search">{t(`common.search`)}</Label.Root>
      <Input
        type="text"
        placeholder={t(`search.abilityName`)}
        onChange={(e) => searchAbilities(e.target.value)}
      />
      {searchText && (
        <div className="searchContainer">
          <ul>
            {searchRes &&
              searchRes?.map((res) => (
                <li key={res.item.name}>
                  <Link
                    href={{
                      pathname: `/ability/[name]`,
                      query: { name: res.item.name },
                    }}
                    className="searchLink bold"
                  >
                    {names(`ability`, res.item.name)}
                  </Link>
                  <span className="searchId">
                    {res.item.pokemon.length} Pokémon
                  </span>
                </li>
              ))}
          </ul>
        </div>
      )}
    </div>
  );
}
