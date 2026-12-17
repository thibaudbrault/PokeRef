import { RiStarFill, RiStarLine } from '@meronex/icons/ri';
import * as Label from '@radix-ui/react-label';
import Select from 'react-select';
import makeAnimated from 'react-select/animated';

import { type MessageKey, useNames, useTranslation } from '@/i18n';
import { formOptions, generationOptions, IOptions, typeOptions } from '@/utils';

import styles from '../Pokedex.module.scss';
import { Search } from './Search';

type Filter = `generation` | `form` | `type`;

type Props = {
  generation?: string;
  form?: string;
  type?: string;
  // Selecting a filter clears the others and goes back to the first page
  setFilter: (filter: Filter, value?: string) => void;
  onlyFavorites: boolean;
  setOnlyFavorites: (value: boolean) => void;
};

const animatedComponents = makeAnimated();

const filters: { id: Filter; label: MessageKey; options: IOptions[] }[] = [
  { id: `form`, label: `pokedex.form`, options: formOptions },
  { id: `generation`, label: `pokedex.generation`, options: generationOptions },
  { id: `type`, label: `pokedex.type`, options: typeOptions },
];

export function Filters({
  generation,
  form,
  type,
  setFilter,
  onlyFavorites,
  setOnlyFavorites,
}: Props) {
  const { t } = useTranslation();
  const names = useNames();
  // The labels of the options in the language of the page
  const optionLabel = (filter: Filter, option: IOptions) => {
    if (filter === `type`) {
      return names(`type`, option.value);
    }
    if (filter === `generation`) {
      return option.label.replace(`Generation`, t(`common.generation`));
    }
    return option.label;
  };
  const values: Record<Filter, string | undefined> = { generation, form, type };

  return (
    <section className={styles.filters}>
      <Search onGrid={true} />
      {filters.map((filter) => (
        <div className={styles[filter.id]} key={filter.id}>
          <Label.Root htmlFor={`${filter.id}-input`}>
            {t(filter.label)}
          </Label.Root>
          <Select<IOptions, false>
            name={filter.id}
            id={filter.id}
            inputId={`${filter.id}-input`}
            value={
              filter.options.find((o) => o.value === values[filter.id]) ?? null
            }
            className="dropdown"
            classNamePrefix="select"
            components={animatedComponents}
            isClearable
            options={filter.options}
            placeholder={t(`common.select`)}
            getOptionLabel={(option) => optionLabel(filter.id, option)}
            onChange={(option) => setFilter(filter.id, option?.value)}
          />
        </div>
      ))}
      <button
        type="button"
        className={styles.favoritesFilter}
        aria-pressed={onlyFavorites}
        onClick={() => setOnlyFavorites(!onlyFavorites)}
      >
        {onlyFavorites ? (
          <RiStarFill aria-hidden />
        ) : (
          <RiStarLine aria-hidden />
        )}
        {t(`favorites.filter`)}
      </button>
    </section>
  );
}
