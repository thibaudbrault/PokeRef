import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/router';
import ReactPaginate from 'react-paginate';

import { errorToast, Loader, Separator } from '@/components';
import { useScrollDir } from '@/hooks';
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
  const { scrollBtn } = useScrollDir();

  // The filters and the page are in the URL (?generation=gen1, ?form=alola,
  // ?type=fire, ?page=3) so a filtered Pokédex can be shared and survives a
  // reload. Only one filter is active at a time.
  const generation = optionParam(router.query.generation, generationOptions);
  const form = optionParam(router.query.form, formOptions);
  const type = optionParam(router.query.type, typeOptions);
  const page = Math.max(0, Number(router.query.page ?? 1) - 1) || 0;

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
    enabled: !type,
  });

  const typePokemon = useQuery({
    queryKey: [QueryKeys.TYPE.POKEMON, type],
    queryFn: () => getTypePokemon(type as string),
    enabled: !!type,
  });

  const current = type ? typePokemon : list;
  const pokedex = type
    ? typePokemon.data?.toSorted((a, b) => a.id - b.id)
    : list.data?.results;
  // The generations and forms are displayed at once, the Pokédex by page
  const pageCount =
    !type && !generation && !form && list.data
      ? Math.ceil(list.data.count / PAGE_SIZE)
      : 0;

  if (current.isError) {
    errorToast(current.error.message, `pokedex`);
  }

  return (
    <>
      <Heading />
      <main className="mainBig">
        <Filters
          generation={generation}
          form={form}
          type={type}
          setFilter={(key, value) => setQuery({ [key]: value })}
        />
        <Separator />
        <p className={styles.explanation}>
          Click on a Pokémon's name to get the Pokémon info / Click on a type to
          get the type info
        </p>
        {current.isPending ? (
          <Loader />
        ) : (
          <List filteredPokedex={pokedex ?? []} />
        )}
        <Separator />
        {scrollBtn()}
        {pageCount > 1 && (
          <ReactPaginate
            className="pagination"
            breakLabel="..."
            forcePage={page}
            onPageChange={({ selected }) =>
              setQuery({ page: selected > 0 ? selected + 1 : undefined })
            }
            nextLabel=">"
            pageRangeDisplayed={3}
            marginPagesDisplayed={2}
            pageCount={pageCount}
            previousLabel="<"
            renderOnZeroPageCount={() => null}
          />
        )}
      </main>
    </>
  );
}

export default Pokedex;
