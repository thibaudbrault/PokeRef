import { useState } from 'react';

import * as Label from '@radix-ui/react-label';
import { useQuery, type UseQueryResult } from '@tanstack/react-query';
import Fuse, { FuseResult } from 'fuse.js';

import { Input } from '@/components';
import { Link } from '@/components/Link';
import { useNames, useTranslation } from '@/i18n';
import {
  BASE_URL,
  ImageWithFallback,
  QueryKeys,
  getPokedexResults,
  removeDash,
  removeLongName,
} from '@/utils';

import styles from '../Pokedex.module.scss';

import type { INamedApiResource } from '@/types';

type Props = {
  onGrid?: boolean;
};

export function Search({ onGrid }: Props) {
  const { t, locale } = useTranslation();
  const names = useNames();
  const { data: pokedex }: UseQueryResult<INamedApiResource[]> = useQuery({
    queryKey: [QueryKeys.SEARCH],
    queryFn: getPokedexResults,
  });

  const [searchRes, setSearchRes] = useState<FuseResult<INamedApiResource>[]>(
    [],
  );

  const searchPokedex = (text: string) => {
    if (pokedex) {
      const fuse = new Fuse(pokedex, {
        // The English names (slugs) and the names in the page language
        keys: [
          `name`,
          { name: `label`, getFn: (p) => names(`pokemon`, p.name) },
        ],
        includeMatches: true,
      });
      setSearchRes(fuse.search(text).slice(0, 5));
    }
  };

  return (
    <div className={onGrid ? `${styles.search} search` : `search`}>
      <Label.Root htmlFor="search">{t(`common.search`)}</Label.Root>
      <Input
        type="text"
        id="search"
        placeholder={t(`search.pokemonName`)}
        onChange={(e) => searchPokedex(e.target.value)}
      />
      {searchRes.length > 0 && (
        <div className="searchContainer">
          <ul>
            {searchRes?.map((res) => (
              <li key={res.item.name}>
                <Link
                  href={{
                    pathname: `/pokemon/[name]`,
                    query: { name: res.item.name },
                  }}
                  className="searchLink"
                >
                  <ImageWithFallback
                    src={
                      `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${res.item.url
                        .replace(`${BASE_URL}/pokemon/`, ``)
                        .slice(0, -1)}.png` || ``
                    }
                    alt=""
                    width={48}
                    height={48}
                    fallbackSrc={`/images/other/unknown.png`}
                  />
                  <p className="capitalize">
                    {locale === `en`
                      ? removeLongName(removeDash(res.item.name))
                      : names(`pokemon`, res.item.name)}
                  </p>
                  <span className="searchId">
                    {res.item.url
                      .replace(`${BASE_URL}/pokemon/`, ``)
                      .slice(0, -1)
                      .padStart(3, `0`)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
