import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/router';

import { Loader, Pagination, QueryError, Separator } from '@/components';
import { useFavorites, usePokemonByNames, useScrollDir } from '@/hooks';
import { useTranslation } from '@/i18n';
import { Filters, Heading, List } from '@/modules/pokedex';
import styles from '@/modules/pokedex/Pokedex.module.scss';
import {
  formOptions,
  generationOptions,
  getList,
  getTypePokemon,
  QueryKeys,
  typeOptions,
} from '@/utils';

import type { IPokemon } from '@/types';

const PAGE_SIZE = 50;

// A query parameter, if it is one of the options
const optionParam = (
  value: string | string[] | undefined,
  options: { value: string }[],
) => options.find((o) => o.value === value)?.value;

function Pokedex() {
  const router = useRouter();
  const { t } = useTranslation();
  const { scrollBtn } = useScrollDir();

  // The filters and the page are in the URL (?generation=gen1, ?form=alola,
  // ?type=fire, ?page=3) so a filtered Pokédex can be shared and survives a
  // reload. Only one filter is active at a time.
  const generation = optionParam(router.query.generation, generationOptions);
  const form = optionParam(router.query.form, formOptions);
  const type = optionParam(router.query.type, typeOptions);
  const page = Math.max(0, Number(router.query.page ?? 1) - 1) || 0;
  // ?favorites=1 shows the favorite Pokémon only
  const onlyFavorites = router.query.favorites === `1`;
  const { favorites } = useFavorites();

  const setQuery = (query: Record<string, string | number | undefined>) => {
    window.scrollTo(0, 0);
    router.push(
      {
        query: Object.fromEntries(
          Object.entries(query).filter(([, value]) => value !== undefined),
        ),
      },
      undefined,
      { shallow: true, scroll: false },
    );
  };

  const list = useQuery({
    queryKey: [QueryKeys.POKEDEX, page, generation, form],
    queryFn: () =>
      getList<IPokemon>(`pokemon`, PAGE_SIZE, page * PAGE_SIZE, {
        generation,
        form,
      }),
    placeholderData: keepPreviousData,
    enabled: !type && !onlyFavorites,
  });

  const typePokemon = useQuery({
    queryKey: [QueryKeys.TYPE.POKEMON, type],
    queryFn: () => getTypePokemon(type as string),
    enabled: !!type && !onlyFavorites,
  });

  const favoritePokemon = usePokemonByNames(onlyFavorites ? favorites : []);

  const current = onlyFavorites ? favoritePokemon : type ? typePokemon : list;
  const pokedex = onlyFavorites
    ? favoritePokemon.pokemon
    : type
      ? typePokemon.data?.toSorted((a, b) => a.id - b.id)
      : list.data?.results;
  // The generations and forms are displayed at once, the Pokédex by page
  const pageCount =
    !onlyFavorites && !type && !generation && !form && list.data
      ? Math.ceil(list.data.count / PAGE_SIZE)
      : 0;

  return (
    <>
      <Heading />
      <main className="mainBig">
        <Filters
          generation={generation}
          form={form}
          type={type}
          setFilter={(key, value) => setQuery({ [key]: value })}
          onlyFavorites={onlyFavorites}
          setOnlyFavorites={(value) =>
            setQuery({ favorites: value ? `1` : undefined })
          }
        />
        <Separator />
        <p className={styles.explanation}>{t(`pokedex.explanation`)}</p>
        {current.isError ? (
          <QueryError />
        ) : current.isPending ? (
          <Loader />
        ) : onlyFavorites && favorites.length === 0 ? (
          <p className={styles.explanation}>{t(`favorites.empty`)}</p>
        ) : (
          <List filteredPokedex={pokedex ?? []} />
        )}
        <Separator />
        {scrollBtn()}
        {pageCount > 1 && (
          <Pagination
            pageCount={pageCount}
            pageIndex={page}
            onPageChange={(selected) =>
              setQuery({ page: selected > 0 ? selected + 1 : undefined })
            }
          />
        )}
      </main>
    </>
  );
}

export default Pokedex;
