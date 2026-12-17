import { FaChevronRight } from '@meronex/icons/fa';
import { useQuery, type UseQueryResult } from '@tanstack/react-query';
import Image from 'next/image';

import { QueryError, SmallLoader } from '@/components';
import { Link } from '@/components/Link';
import { useNames, useTranslation } from '@/i18n';
import { getAllEvo, QueryKeys } from '@/utils';

import { Conditions } from './Conditions';
import styles from './Evolution.module.scss';

import type { IEvolutionChain, IPokemon } from '@/types';

type Props = {
  evolution: IEvolutionChain;
  name: string;
};

export function Evolution({ evolution, name }: Props) {
  const { t } = useTranslation();
  const names = useNames();
  const {
    isPending,
    isError,
    data: evo,
  }: UseQueryResult<IPokemon[], Error> = useQuery({
    queryKey: [QueryKeys.EVOLUTIONS, name],
    queryFn: () => getAllEvo(evolution),
    enabled: !!evolution,
  });

  if (isError) {
    return (
      <QueryError
        section={{ id: `evolution`, title: t(`pokemon.evolutionChain`) }}
      />
    );
  }

  if (isPending) {
    return <SmallLoader />;
  }

  return (
    <section className={styles.section} id="evolution">
      <h3 className="h3">{t(`pokemon.evolutionChain`)}</h3>
      <div className={styles.container}>
        <div className={styles.base}>
          <div>
            <>
              {evo?.map(
                (e: IPokemon) =>
                  e?.name === evolution?.chain?.species?.name && (
                    <Image
                      key={e.name}
                      src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${e.id}.png`}
                      alt=""
                      width={96}
                      height={96}
                    />
                  ),
              )}
              <Link
                href={{
                  pathname: `/pokemon/[name]`,
                  query: { name: evolution?.chain?.species?.name },
                }}
              >
                {names(`pokemon`, evolution?.chain?.species?.name ?? ``)}
              </Link>
            </>
          </div>
        </div>
        {evolution?.chain?.evolves_to?.length !== 0 && (
          <div className={styles.evolution}>
            <div className={styles.stage}>
              {evolution?.chain?.evolves_to?.map((ee) => (
                <div className={styles.element} key={ee.species.name}>
                  <div>
                    <Conditions details={ee.evolution_details ?? []} />
                    <FaChevronRight />
                  </div>
                  <div>
                    {evo?.map(
                      (e: IPokemon) =>
                        e.name === ee.species.name && (
                          <Image
                            key={e.name}
                            src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${e.id}.png`}
                            alt=""
                            width={96}
                            height={96}
                          />
                        ),
                    )}
                    <Link
                      href={{
                        pathname: `/pokemon/[name]`,
                        query: { name: ee.species.name },
                      }}
                    >
                      {names(`pokemon`, ee.species.name)}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
            {evolution?.chain?.evolves_to?.map(
              (ee) =>
                ee?.evolves_to?.length !== 0 && (
                  <div className={styles.final} key={ee.species.name}>
                    {ee?.evolves_to?.map((eee) => (
                      <div className={styles.stage} key={eee.species.name}>
                        <div className={styles.element}>
                          <div>
                            <Conditions details={eee.evolution_details ?? []} />
                            <FaChevronRight />
                          </div>
                          <div>
                            {evo?.map(
                              (e: IPokemon) =>
                                e.name === eee.species.name && (
                                  <Image
                                    key={e.name}
                                    src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${e.id}.png`}
                                    alt=""
                                    width={96}
                                    height={96}
                                  />
                                ),
                            )}
                            <Link
                              href={{
                                pathname: `/pokemon/[name]`,
                                query: { name: eee.species.name },
                              }}
                            >
                              {names(`pokemon`, eee.species.name)}
                            </Link>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ),
            )}
          </div>
        )}
      </div>
    </section>
  );
}
