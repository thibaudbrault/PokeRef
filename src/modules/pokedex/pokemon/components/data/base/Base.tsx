import { Link } from '@/components/Link';
import { useNames, useTranslation } from '@/i18n';
import { FORM_ID_START } from '@/utils';

import styles from '../Data.module.scss';

import type { IGenus, IPokemon, IPokemonSpecies } from '@/types';

type Props = {
  pokemon: IPokemon;
  species?: IPokemonSpecies;
};

export function Base({ pokemon, species }: Props) {
  const { t, locale } = useTranslation();
  const names = useNames();
  // Convert height and weight to meters and kilograms and round the number
  const height = Number.parseFloat((pokemon.height * 0.1).toFixed(2));
  const weight = Number.parseFloat((pokemon.weight * 0.1).toFixed(2));
  const heightFt = (height * 3.28084).toFixed(1).replace(`.`, `'`) + `"`;
  const weightLb = Number.parseFloat((weight * 2.20462).toFixed(2));

  // The category in the page language, or else in English
  const filterGenera: IGenus | undefined =
    species?.genera.find((sg) => sg.language.name === locale) ??
    species?.genera.find((sg) => sg.language.name === `en`);

  return (
    <table className={styles.table}>
      <tbody>
        <tr>
          <th>{t(`pokemon.number`)}</th>
          <td>
            {pokemon?.id < FORM_ID_START
              ? `# ${pokemon?.id?.toString()?.padStart(3, `0`)}`
              : `# ${pokemon.species.url.match(/\d/g)?.slice(1).join(``)}`}
          </td>
        </tr>
        <tr>
          <th>{t(`pokemon.abilities`)}</th>
          <td>
            <ul>
              {pokemon.abilities?.map((pa) => (
                <li key={pa.ability.name}>
                  <Link
                    className="tLink"
                    href={{
                      pathname: `/ability/[name]`,
                      query: { name: pa.ability.name },
                    }}
                    key={pa.ability.name}
                  >
                    {names(`ability`, pa.ability.name)}
                  </Link>
                  {pa.is_hidden && (
                    <small className="small">
                      {` `}
                      {t(`pokemon.hiddenAbility`)}
                    </small>
                  )}
                </li>
              ))}
            </ul>
          </td>
        </tr>
        <tr>
          <th>{t(`pokemon.height`)}</th>
          <td>
            {height.toString()} m ({heightFt})
          </td>
        </tr>
        <tr>
          <th>{t(`pokemon.weight`)}</th>
          <td>
            {weight.toString()} kg ({weightLb} lbs)
          </td>
        </tr>
        {pokemon.id < FORM_ID_START && (
          <>
            <tr>
              <th>{t(`pokemon.category`)}</th>
              <td>{filterGenera && filterGenera?.genus}</td>
            </tr>
            <tr>
              <th>{t(`pokemon.shape`)}</th>
              <td>{species?.shape?.name}</td>
            </tr>
            <tr>
              <th>{t(`pokemon.color`)}</th>
              <td>{species?.color?.name}</td>
            </tr>
          </>
        )}
      </tbody>
    </table>
  );
}
