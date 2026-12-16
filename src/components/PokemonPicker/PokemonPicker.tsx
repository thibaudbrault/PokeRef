import { useId, useMemo, useState } from 'react';

import * as Label from '@radix-ui/react-label';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import Select from 'react-select';

import { useNames, useTranslation } from '@/i18n';
import { QueryKeys, removeDash } from '@/utils';

import styles from './PokemonPicker.module.scss';

import type { SearchIndex } from '@/pages/api/search';

type Option = { value: string; label: string };

type Props = {
  label: string;
  onSelect: (name: string) => void;
  // The Pokémon already picked, left out of the suggestions
  exclude?: readonly string[];
  disabled?: boolean;
};

const MAX_OPTIONS = 20;

// Normalized for the search: no accents, no case, no dashes
const normalize = (text: string) =>
  text
    .normalize(`NFD`)
    .replace(/[\u0300-\u036f]/g, ``)
    .replace(/-/g, ` `)
    .toLowerCase();

// A field to pick a Pokémon by name, in the language of the page
export function PokemonPicker({
  label,
  onSelect,
  exclude = [],
  disabled,
}: Props) {
  const { t } = useTranslation();
  const names = useNames();
  const inputId = useId();
  const [input, setInput] = useState(``);

  // The same index as the global search
  const { data: index, isPending } = useQuery({
    queryKey: [QueryKeys.SEARCH, `global`],
    queryFn: async () => (await axios.get<SearchIndex>(`/api/search`)).data,
  });

  const all = useMemo(
    () =>
      (index?.pokemon ?? []).map((name) => {
        const label = names(`pokemon`, name);
        return {
          value: name,
          label,
          search: `${normalize(label)} ${normalize(name)}`,
        };
      }),
    [index, names],
  );

  // Only the first matches: the list has more than 1,000 Pokémon
  const options = useMemo<Option[]>(() => {
    const text = normalize(input.trim());
    if (!text) {
      return [];
    }
    const matches = all.filter(
      (o) => o.search.includes(text) && !exclude.includes(o.value),
    );
    // The names that start with the text first
    matches.sort(
      (a, b) =>
        Number(!a.search.startsWith(text)) - Number(!b.search.startsWith(text)),
    );
    return matches.slice(0, MAX_OPTIONS);
  }, [all, input, exclude]);

  return (
    <div className={styles.picker}>
      <Label.Root htmlFor={inputId}>{label}</Label.Root>
      <Select<Option, false>
        inputId={inputId}
        className="dropdown"
        classNamePrefix="select"
        value={null}
        inputValue={input}
        onInputChange={(value) => setInput(value)}
        options={options}
        // The options are already filtered
        filterOption={null}
        isDisabled={disabled}
        isLoading={isPending}
        placeholder={t(`picker.placeholder`)}
        noOptionsMessage={() =>
          input.trim() ? t(`picker.noResult`) : t(`picker.typeName`)
        }
        formatOptionLabel={(option) => (
          <span className={styles.option}>{option.label}</span>
        )}
        getOptionLabel={(option) => option.label || removeDash(option.value)}
        onChange={(option) => {
          if (option) {
            onSelect(option.value);
            setInput(``);
          }
        }}
      />
    </div>
  );
}
