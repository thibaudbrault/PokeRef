import Image from 'next/image';

import { useNames } from '@/i18n';
import { TYPES, type TypeName } from '@/utils';

import styles from './Calculator.module.scss';

type Props = {
  label: string;
  selected: TypeName[];
  max: number;
  onChange: (types: TypeName[]) => void;
};

// A grid of the 18 types, up to `max` of them can be selected. Selecting one
// more replaces the oldest selected type.
export function TypePicker({ label, selected, max, onChange }: Props) {
  const names = useNames();
  const toggle = (type: TypeName) => {
    if (selected.includes(type)) {
      onChange(selected.filter((t) => t !== type));
    } else {
      onChange([...selected, type].slice(-max));
    }
  };

  return (
    <fieldset className={styles.picker}>
      <legend>{label}</legend>
      <div className={styles.grid}>
        {TYPES.map((type) => (
          <button
            key={type}
            type="button"
            className={`${styles.typeButton} type`}
            data-type={type}
            aria-pressed={selected.includes(type)}
            onClick={() => toggle(type)}
          >
            <Image
              src={`/images/types/${type}.png`}
              alt=""
              width={20}
              height={20}
            />
            {names(`type`, type)}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
