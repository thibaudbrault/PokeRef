import { useEffect, useId, useMemo, useRef, useState } from 'react';

import { RiSearchLine } from '@meronex/icons/ri';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import Fuse from 'fuse.js';
import { useRouter } from 'next/router';

import { QueryKeys, removeDash } from '@/utils';

import styles from './GlobalSearch.module.scss';

import type { SearchIndex, SearchResource } from '@/pages/api/search';

type Entry = { name: string; resource: SearchResource };

const labels: Record<SearchResource, string> = {
  pokemon: `Pokémon`,
  move: `Move`,
  ability: `Ability`,
  type: `Type`,
  item: `Item`,
  location: `Location`,
};

const MAX_RESULTS = 10;

const hrefOf = ({ name, resource }: Entry) => `/${resource}/${name}`;

// Search every Pokémon, move, ability, type, item and location from any page.
// Opened with the header button, Ctrl+K / ⌘K or `/`.
export function GlobalSearch() {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const [text, setText] = useState(``);
  const [active, setActive] = useState(0);
  const listId = useId();

  // The index is only loaded once the search is opened
  const { data: index, isPending } = useQuery({
    queryKey: [QueryKeys.SEARCH, `global`],
    queryFn: async () => (await axios.get<SearchIndex>(`/api/search`)).data,
    enabled: open,
  });

  const fuse = useMemo(() => {
    if (!index) {
      return null;
    }
    const entries: Entry[] = (Object.keys(index) as SearchResource[]).flatMap(
      (resource) => index[resource].map((name) => ({ name, resource })),
    );
    // Names use dashes (`mr-mime`): search them with spaces too
    return new Fuse(entries, {
      keys: [{ name: `name`, getFn: (e) => removeDash(e.name) }],
      threshold: 0.3,
      ignoreLocation: true,
    });
  }, [index]);

  const results = useMemo(
    () =>
      fuse && text.trim()
        ? fuse.search(text.trim(), { limit: MAX_RESULTS }).map((r) => r.item)
        : [],
    [fuse, text],
  );

  const show = () => {
    setOpen(true);
    dialogRef.current?.showModal();
  };

  const close = () => {
    dialogRef.current?.close();
  };

  const go = (entry: Entry) => {
    close();
    router.push(hrefOf(entry));
  };

  // Keyboard shortcuts to open the search from anywhere
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      const typing =
        target.isContentEditable ||
        [`INPUT`, `TEXTAREA`, `SELECT`].includes(target.tagName);
      if (
        (event.key.toLowerCase() === `k` && (event.ctrlKey || event.metaKey)) ||
        (event.key === `/` && !typing)
      ) {
        event.preventDefault();
        setOpen(true);
        dialogRef.current?.showModal();
      }
    };
    window.addEventListener(`keydown`, onKeyDown);
    return () => window.removeEventListener(`keydown`, onKeyDown);
  }, []);

  const onInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === `ArrowDown` && results.length) {
      event.preventDefault();
      setActive((active + 1) % results.length);
    } else if (event.key === `ArrowUp` && results.length) {
      event.preventDefault();
      setActive((active - 1 + results.length) % results.length);
    } else if (event.key === `Enter` && results[active]) {
      event.preventDefault();
      go(results[active]);
    }
  };

  return (
    <>
      <button
        type="button"
        className={styles.trigger}
        onClick={show}
        aria-haspopup="dialog"
        aria-label="Search (Ctrl+K)"
        data-testid="searchBtn"
      >
        <RiSearchLine />
        <span className={styles.triggerText}>Search</span>
        <kbd className={styles.kbd}>Ctrl K</kbd>
      </button>
      {/* The click only closes the dialog from its backdrop: the keyboard
          equivalent is Escape, handled natively by <dialog> */}
      {/* eslint-disable-next-line jsx-a11y-x/click-events-have-key-events, jsx-a11y-x/no-noninteractive-element-interactions */}
      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-label="Search PokéRef"
        onClose={() => {
          setOpen(false);
          setText(``);
          setActive(0);
        }}
        // Close when clicking the backdrop (outside the content)
        onClick={(event) => event.target === dialogRef.current && close()}
      >
        <div className={styles.content}>
          <input
            className={styles.input}
            type="search"
            role="combobox"
            aria-label="Search a Pokémon, move, ability, type, item or location"
            aria-expanded={results.length > 0}
            aria-controls={listId}
            aria-activedescendant={
              results[active] ? `${listId}-${active}` : undefined
            }
            aria-autocomplete="list"
            placeholder="Pokémon, move, ability, type, item, location…"
            autoComplete="off"
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              setActive(0);
            }}
            onKeyDown={onInputKeyDown}
          />
          <div id={listId} role="listbox" className={styles.results}>
            {results.map((entry, i) => (
              <div
                key={hrefOf(entry)}
                id={`${listId}-${i}`}
                role="option"
                // The focus stays in the input (aria-activedescendant)
                tabIndex={-1}
                aria-selected={i === active}
                className={styles.result}
                onMouseEnter={() => setActive(i)}
                onMouseDown={(event) => {
                  // Keep the focus in the input
                  event.preventDefault();
                  go(entry);
                }}
              >
                <span className={styles.name}>{removeDash(entry.name)}</span>
                <span className={styles.resource}>
                  {labels[entry.resource]}
                </span>
              </div>
            ))}
          </div>
          {open && text.trim() && !isPending && results.length === 0 && (
            <p className={styles.empty}>No result for “{text.trim()}”</p>
          )}
          {open && isPending && <p className={styles.empty}>Loading…</p>}
          <p className={styles.help}>
            <kbd className={styles.kbd}>↑</kbd>
            {` `}
            <kbd className={styles.kbd}>↓</kbd>
            {` `}
            to move, <kbd className={styles.kbd}>Enter</kbd> to open,{` `}
            <kbd className={styles.kbd}>Esc</kbd> to close
          </p>
        </div>
      </dialog>
    </>
  );
}
