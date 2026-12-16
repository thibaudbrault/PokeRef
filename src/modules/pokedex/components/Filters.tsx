import * as Label from '@radix-ui/react-label';
import Select from 'react-select';
import makeAnimated from 'react-select/animated';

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
};

const animatedComponents = makeAnimated();

const filters: { id: Filter; label: string; options: IOptions[] }[] = [
  { id: `form`, label: `Form`, options: formOptions },
  { id: `generation`, label: `Generation`, options: generationOptions },
  { id: `type`, label: `Type`, options: typeOptions },
];

export function Filters({ generation, form, type, setFilter }: Props) {
  const values: Record<Filter, string | undefined> = { generation, form, type };

  return (
    <section className={styles.filters}>
      <Search onGrid={true} />
      {filters.map((filter) => (
        <div className={styles[filter.id]} key={filter.id}>
          <Label.Root htmlFor={`${filter.id}-input`}>{filter.label}</Label.Root>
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
            placeholder="Select"
            onChange={(option) => setFilter(filter.id, option?.value)}
          />
        </div>
      ))}
    </section>
  );
}
