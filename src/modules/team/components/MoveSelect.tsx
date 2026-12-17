import { useId, useMemo } from 'react';

import { useQuery } from '@tanstack/react-query';
import Select from 'react-select';

import { useNames, useTranslation } from '@/i18n';
import { getLearnset, QueryKeys } from '@/utils';

import { MAX_MOVES } from '../members';
import { MOVES } from '../moves';
import styles from '../Team.module.scss';

interface Option {
  value: string;
  label: string;
}

interface Props {
  pokemon: string;
  label: string;
  moves: string[];
  onChange: (moves: string[]) => void;
}

// The moves of a member, among the moves it can learn
export function MoveSelect({ pokemon, label, moves, onChange }: Props) {
  const { t } = useTranslation();
  const names = useNames();
  const inputId = useId();
  const { data, isPending, isError } = useQuery({
    queryKey: [QueryKeys.LEARNSET, pokemon],
    queryFn: () => getLearnset(pokemon),
  });

  const options = useMemo<Option[]>(
    () =>
      (data ?? [])
        .filter((move) => move in MOVES)
        .map((move) => ({ value: move, label: names(`move`, move) }))
        .sort((a, b) => a.label.localeCompare(b.label)),
    [data, names],
  );
  const value = moves.map((move) => ({
    value: move,
    label: names(`move`, move),
  }));

  return (
    <div className={styles.moveSelect}>
      <label htmlFor={inputId} className={styles.moveLabel}>
        {t(`team.movesOf`, { name: label, max: MAX_MOVES })}
      </label>
      {isError ? (
        <p role="alert">{t(`team.learnsetError`)}</p>
      ) : (
        <Select<Option, true>
          inputId={inputId}
          isMulti
          className="dropdown"
          classNamePrefix="select"
          value={value}
          options={options}
          isLoading={isPending}
          isOptionDisabled={() => moves.length >= MAX_MOVES}
          placeholder={t(`team.movesPlaceholder`)}
          formatOptionLabel={(option, { context }) => {
            const move = MOVES[option.value];
            return (
              <span className={styles.moveOption}>
                {option.label}
                {context === `menu` && move && (
                  <span className="type" data-type={move[1]}>
                    {names(`type`, move[1])}
                  </span>
                )}
              </span>
            );
          }}
          onChange={(selected) =>
            onChange(selected.slice(0, MAX_MOVES).map((o) => o.value))
          }
        />
      )}
    </div>
  );
}
