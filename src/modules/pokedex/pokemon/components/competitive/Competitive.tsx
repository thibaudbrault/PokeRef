// @ts-nocheck

import { useState } from 'react';

import * as Tabs from '@radix-ui/react-tabs';
import { useQueries } from '@tanstack/react-query';

import { SectionState, SmallLoader } from '@/components';
import { useTranslation } from '@/i18n';
import { QueryKeys, capitalize, getSingle, removeLongName } from '@/utils';

import styles from './Competitive.module.scss';
import { SafeHtml } from './SafeHtml';

import type { IFormatAnalysesSets, IFormatsAnalysesSetName } from '@/types';

type Props = {
  format: string;
  name: string;
};

export function Competitive({ format, name }: Props) {
  const { t } = useTranslation();
  const [toggle, setToggle] = useState<number>(0);

  const [analyses, formats, sets] = useQueries({
    queries: [
      {
        queryKey: [QueryKeys.ANALYSES, format],
        queryFn: () =>
          getSingle(
            `https://raw.githubusercontent.com/pkmn/smogon/main/data/analyses/${format}.json`,
          ),
      },
      {
        queryKey: [QueryKeys.FORMATS],
        queryFn: () =>
          getSingle(
            `https://raw.githubusercontent.com/pkmn/smogon/main/data/formats/index.json`,
          ),
      },
      {
        queryKey: [QueryKeys.SETS, format],
        queryFn: () =>
          getSingle(
            `https://raw.githubusercontent.com/pkmn/smogon/main/data/sets/${format}.json`,
          ),
      },
    ],
  });

  // The section and its title, even when there is nothing to show, so the
  // table of contents can link to it
  const emptySection = (message: string, onRetry?: () => void) => (
    <section className="section" id="competitive">
      <h3 className="h3">{t(`pokemon.competitive`)}</h3>
      <SectionState message={message} onRetry={onRetry} />
    </section>
  );

  const queries = [analyses, formats, sets];
  if (queries.some((q) => q.status === `pending`)) {
    return <SmallLoader />;
  }
  // The analyses come from Smogon (through GitHub): the rest of the page
  // works without them
  if (queries.some((q) => q.status === `error`)) {
    return emptySection(t(`pokemon.competitiveError`), () =>
      queries.forEach((q) => q.isError && q.refetch()),
    );
  }

  const pokemonAnalyses = Object.entries(analyses.data)
    .map(([pokemonAnalysesName, value]) =>
      Object.assign({ pokemonAnalysesName }, value),
    )
    .find((n) => n.pokemonAnalysesName === removeLongName(capitalize(name)));

  const pokemonSets = Object.entries(sets.data)
    .map(([pokemonSetsName, value]) =>
      Object.assign({ pokemonSetsName }, value),
    )
    .find((n) => n.pokemonSetsName === removeLongName(capitalize(name)));

  if (pokemonAnalyses && pokemonSets) {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { pokemonAnalysesName, ...filteredAnalyses } = pokemonAnalyses;
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { pokemonSetsName, ...filteredSets } = pokemonSets;

    if (
      Object.keys(filteredAnalyses).length > 0 &&
      Object.keys(filteredSets).length > 0
    ) {
      const formattedName = (formatName: string) => {
        return (
          Object.entries(formats.data)
            .filter((f) => f[0] === formatName && f[1])
            .flat()[1] || formatName
        );
      };

      const setsEntries = (obj) => {
        return Object.entries(obj)[toggle][1];
      };

      const overview: string | undefined =
        setsEntries(filteredAnalyses).overview;

      const comments: string | undefined =
        setsEntries(filteredAnalyses).comments;

      const textFormatting = (str: string) =>
        str.replaceAll(`-types`, ` types`).replaceAll(`-type`, ` type`);

      const setSpecs = (
        obj: Record<string, unknown>,
        i: number,
        value: string,
      ) => {
        return Object.values(Object.entries(obj)[toggle][1])[i][value];
      };

      const majEv = {
        hp: `Hp`,
        atk: `Atk`,
        def: `Def`,
        spa: `SpA`,
        spd: `SpD`,
        spe: `Spe`,
      };

      const detailedSets = Object.keys(
        Object.values(Object.entries(filteredSets)[toggle][1])[0],
      );

      return (
        <Tabs.Root
          className="TabsRootSection"
          id="competitive"
          defaultValue={String(toggle)}
        >
          <h3 className="h3">{t(`pokemon.competitive`)}</h3>
          <Tabs.List
            className="TabsList overflowX"
            aria-label={t(`pokemon.formats`)}
          >
            {Object.keys(filteredAnalyses).map((fa, i) => (
              <Tabs.Trigger
                key={fa}
                className="TabsTrigger"
                value={String(i)}
                onClick={() => setToggle(i)}
              >
                {formattedName(fa) as string}
              </Tabs.Trigger>
            ))}
          </Tabs.List>
          <Tabs.Content value={String(toggle)}>
            <ul className={styles.list}>
              {overview && (
                <li>
                  <h4 className="h4">{t(`pokemon.analysis`)}</h4>
                  <SafeHtml className={styles.desc} html={overview} />
                </li>
              )}
              {Object.entries(
                setsEntries(filteredAnalyses as IFormatAnalysesSets).sets,
              )?.map(([setName, s]: [string, IFormatsAnalysesSetName], i) => (
                <li key={setName}>
                  <h4 className="h4">{setName}</h4>
                  <div className={styles.specs}>
                    <ul>
                      {setSpecs(filteredSets, i, `moves`).map(
                        (move: string | string[], index: number) =>
                          (typeof move === `string` || Array.isArray(move)) && (
                            <li
                              key={Array.isArray(move) ? move.join(`/`) : move}
                            >
                              {t(`competitive.move`, { number: index + 1 })}
                              {` `}
                              <b>
                                {Array.isArray(move)
                                  ? move
                                      .filter((m) => typeof m === `string`)
                                      .join(` / `)
                                  : move}
                              </b>
                            </li>
                          ),
                      )}
                    </ul>
                    {detailedSets.length > 1 &&
                      detailedSets.find(
                        (d: string) => d !== `level` && d !== `moves`,
                      ) && (
                        <ul>
                          <li>
                            {typeof setSpecs(filteredSets, i, `item`) ===
                            `string` ? (
                              <>
                                {t(`competitive.item`)}
                                {` `}
                                <b>{setSpecs(filteredSets, i, `item`)}</b>
                              </>
                            ) : (
                              <>
                                {t(`competitive.items`)}
                                {` `}
                                <b>
                                  {setSpecs(filteredSets, i, `item`).join(
                                    ` / `,
                                  )}
                                </b>
                              </>
                            )}
                          </li>
                          <li>
                            {t(`competitive.nature`)}
                            {` `}
                            <b>
                              {typeof setSpecs(filteredSets, i, `nature`) ===
                              `string`
                                ? setSpecs(filteredSets, i, `nature`)
                                : `-`}
                            </b>
                          </li>
                          <li>
                            {t(`competitive.evs`)}
                            {` `}
                            <b>
                              {typeof setSpecs(filteredSets, i, `evs`) ===
                              `object`
                                ? Object.entries(
                                    setSpecs(filteredSets, i, `evs`),
                                  )
                                    .join(` / `)
                                    .replaceAll(`,`, ` `)
                                    .replace(
                                      /\b(?:hp|atk|def|spa|spd|spe)\b/gi,
                                      (matched) => majEv[matched],
                                    )
                                : `-`}
                            </b>
                          </li>
                        </ul>
                      )}
                  </div>
                  {s.description && (
                    <SafeHtml
                      className={styles.desc}
                      html={textFormatting(s.description)}
                    />
                  )}
                </li>
              ))}
              {comments && (
                <li>
                  <SafeHtml
                    className={styles.comment}
                    html={textFormatting(comments)}
                  />
                </li>
              )}
            </ul>
          </Tabs.Content>
        </Tabs.Root>
      );
    }
  }

  return emptySection(t(`pokemon.noCompetitive`));
}
