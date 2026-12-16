import { useState } from 'react';

import * as Label from '@radix-ui/react-label';
import { type SubmitHandler, useForm } from 'react-hook-form';

import { Button, Input, Separator } from '@/components';
import { useNames, useTranslation } from '@/i18n';
import { isNeutral, natures } from '@/utils';

import { Results } from '../results';
import styles from '../Stats.module.scss';

import type { IPokemonStat } from '@/types';

type Props = {
  baseStat: IPokemonStat[];
};

export interface IStatsForm {
  attackEv: number;
  attackIv: number;
  defenseEv: number;
  defenseIv: number;
  hpEv: number;
  hpIv: number;
  level: number;
  specialAttackEv: number;
  specialAttackIv: number;
  specialDefenseEv: number;
  specialDefenseIv: number;
  speedEv: number;
  speedIv: number;
  nature: string;
}

export function Calculator({ baseStat }: Props) {
  const { t } = useTranslation();
  const names = useNames();
  const [stats, setStats] = useState<IStatsForm | null>(null);

  const { register, handleSubmit } = useForm<IStatsForm>();
  const onSubmit: SubmitHandler<IStatsForm> = (data) => setStats(data);

  return (
    <>
      <form onSubmit={handleSubmit(onSubmit)}>
        <table className={styles.table}>
          <tbody>
            <tr>
              <th>
                <Label.Root htmlFor="level">{t(`pokemon.level`)}</Label.Root>
              </th>
              <td colSpan={2}>
                <Input
                  type="number"
                  min={1}
                  max={100}
                  {...register(`level`, { valueAsNumber: true })}
                  required
                  placeholder={t(`pokemon.levelPlaceholder`)}
                />
              </td>
            </tr>
            <tr>
              <th>
                <Label.Root htmlFor="hp">{t(`stat.hp`)}</Label.Root>
              </th>
              <td>
                <Input
                  type="number"
                  min={0}
                  max={252}
                  {...register(`hpEv`, { valueAsNumber: true })}
                  required
                  placeholder={t(`pokemon.evPlaceholder`)}
                />
              </td>
              <td>
                <Input
                  type="number"
                  min={0}
                  max={31}
                  {...register(`hpIv`, { valueAsNumber: true })}
                  required
                  placeholder={t(`pokemon.ivPlaceholder`)}
                />
              </td>
            </tr>
            <tr>
              <th>
                <Label.Root htmlFor="attack">{t(`stat.attack`)}</Label.Root>
              </th>
              <td>
                <Input
                  type="number"
                  min={0}
                  max={252}
                  {...register(`attackEv`, { valueAsNumber: true })}
                  required
                  placeholder={t(`pokemon.evPlaceholder`)}
                />
              </td>
              <td>
                <Input
                  type="number"
                  min={0}
                  max={31}
                  {...register(`attackIv`, { valueAsNumber: true })}
                  required
                  placeholder={t(`pokemon.ivPlaceholder`)}
                />
              </td>
            </tr>
            <tr>
              <th>
                <Label.Root htmlFor="defense">{t(`stat.defense`)}</Label.Root>
              </th>
              <td>
                <Input
                  type="number"
                  min={0}
                  max={252}
                  {...register(`defenseEv`, { valueAsNumber: true })}
                  required
                  placeholder={t(`pokemon.evPlaceholder`)}
                />
              </td>
              <td>
                <Input
                  type="number"
                  min={0}
                  max={31}
                  {...register(`defenseIv`, { valueAsNumber: true })}
                  required
                  placeholder={t(`pokemon.ivPlaceholder`)}
                />
              </td>
            </tr>
            <tr>
              <th>
                <Label.Root htmlFor="specialAttack">
                  {t(`stat.special-attack`)}
                </Label.Root>
              </th>
              <td>
                <Input
                  type="number"
                  min={0}
                  max={252}
                  {...register(`specialAttackEv`, { valueAsNumber: true })}
                  required
                  placeholder={t(`pokemon.evPlaceholder`)}
                />
              </td>
              <td>
                <Input
                  type="number"
                  min={0}
                  max={31}
                  {...register(`specialAttackIv`, { valueAsNumber: true })}
                  required
                  placeholder={t(`pokemon.ivPlaceholder`)}
                />
              </td>
            </tr>
            <tr>
              <th>
                <Label.Root htmlFor="specialDefense">
                  {t(`stat.special-defense`)}
                </Label.Root>
              </th>
              <td>
                <Input
                  type="number"
                  min={0}
                  max={252}
                  {...register(`specialDefenseEv`, { valueAsNumber: true })}
                  required
                  placeholder={t(`pokemon.evPlaceholder`)}
                />
              </td>
              <td>
                <Input
                  type="number"
                  min={0}
                  max={31}
                  {...register(`specialDefenseIv`, { valueAsNumber: true })}
                  required
                  placeholder={t(`pokemon.ivPlaceholder`)}
                />
              </td>
            </tr>
            <tr>
              <th>
                <Label.Root htmlFor="speed">{t(`stat.speed`)}</Label.Root>
              </th>
              <td>
                <Input
                  type="number"
                  min={0}
                  max={252}
                  {...register(`speedEv`, { valueAsNumber: true })}
                  required
                  placeholder={t(`pokemon.evPlaceholder`)}
                />
              </td>
              <td>
                <Input
                  type="number"
                  min={0}
                  max={31}
                  {...register(`speedIv`, { valueAsNumber: true })}
                  required
                  placeholder={t(`pokemon.ivPlaceholder`)}
                />
              </td>
            </tr>
            <tr>
              <th>
                <Label.Root htmlFor="nature">{t(`pokemon.nature`)}</Label.Root>
              </th>
              <td colSpan={2}>
                <select {...register(`nature`)} required>
                  {natures.map((n) => (
                    <option key={n.name} value={n.name}>
                      {names(`nature`, n.name)}
                      {isNeutral(n)
                        ? ``
                        : ` : +${t(`stat.${n.increased}`)} / -${t(`stat.${n.decreased}`)}`}
                    </option>
                  ))}
                </select>
              </td>
            </tr>
            <tr>
              <td colSpan={3}>
                <Button size="fit" intent={`primary`}>
                  {t(`pokemon.calculate`)}
                </Button>
              </td>
            </tr>
          </tbody>
        </table>
      </form>
      {stats && (
        <>
          <Separator />
          <Results stats={stats} baseStat={baseStat} />
        </>
      )}
    </>
  );
}
