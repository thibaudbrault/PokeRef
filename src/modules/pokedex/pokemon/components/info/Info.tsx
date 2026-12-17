import { useNames, useTranslation } from '@/i18n';

import { InfoTable } from '../../utils';
import styles from './Info.module.scss';

import type { IEvolutionChain, IPokemon, IPokemonSpecies } from '@/types';

type Props = {
  pokemon: IPokemon;
  species: IPokemonSpecies;
  evolution?: IEvolutionChain;
};

export function Info({ pokemon, species, evolution }: Props) {
  const { t, locale } = useTranslation();
  const names = useNames();
  const female = (species?.gender_rate / 8) * 100;
  const male = 100 - female;
  const context = {
    pokemon,
    species,
    evolution,
    male,
    female,
    t,
    names,
    locale,
  };

  return (
    <section className={styles.section} id="information">
      {InfoTable.map((data) => (
        <div key={data.category}>
          <h3 className="h3">{t(data.category)}</h3>
          <table className={styles.table}>
            <tbody>
              {data.rows.map((row) => (
                <tr key={row.title}>
                  <th>{t(row.title)}</th>
                  <td>{row.value(context)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </section>
  );
}
