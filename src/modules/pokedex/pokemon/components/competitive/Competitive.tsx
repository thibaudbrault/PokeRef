import { useState } from 'react';

import * as Tabs from '@radix-ui/react-tabs';
import { useQuery } from '@tanstack/react-query';

import { SectionState, SmallLoader } from '@/components';
import { useTranslation } from '@/i18n';
import {
  formatEvs,
  formatOptions,
  getCompetitive,
  QueryKeys,
  type CompetitiveSet,
} from '@/utils';

import styles from './Competitive.module.scss';
import { SafeHtml } from './SafeHtml';

type Props = {
  // The generation (`gen9`)
  format: string;
  name: string;
};

// Smogon writes `Fire-types`: `Fire types` reads better
const textFormatting = (text: string) =>
  text.replaceAll(`-types`, ` types`).replaceAll(`-type`, ` type`);

function SetSpecs({ set }: { set: CompetitiveSet }) {
  const { t } = useTranslation();
  const details = [
    {
      label:
        [set.item].flat().length > 1
          ? t(`competitive.items`)
          : t(`competitive.item`),
      value: formatOptions(set.item),
    },
    { label: t(`competitive.ability`), value: formatOptions(set.ability) },
    { label: t(`competitive.nature`), value: formatOptions(set.nature) },
    { label: t(`competitive.evs`), value: formatEvs(set.evs) },
    { label: t(`competitive.teraTypes`), value: formatOptions(set.teratypes) },
  ].filter((d) => d.value);

  return (
    <div className={styles.specs}>
      <ul>
        {set.moves.map((move, index) => (
          <li key={formatOptions(move)}>
            {t(`competitive.move`, { number: index + 1 })}
            {` `}
            <b>{formatOptions(move)}</b>
          </li>
        ))}
      </ul>
      {details.length > 0 && (
        <ul>
          {details.map((d) => (
            <li key={d.label}>
              {d.label} <b>{d.value}</b>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// The Smogon analyses and sets of the Pokémon in each format of the
// generation
export function Competitive({ format, name }: Props) {
  const { t } = useTranslation();
  const [selected, setSelected] = useState<string>();

  const { data, isPending, isError, refetch } = useQuery({
    queryKey: [QueryKeys.COMPETITIVE, name, format],
    queryFn: () => getCompetitive(name, format),
  });

  // The section and its title, even when there is nothing to show, so the
  // table of contents can link to it
  const emptySection = (message: string, onRetry?: () => void) => (
    <section className="section" id="competitive">
      <h3 className="h3">{t(`pokemon.competitive`)}</h3>
      <SectionState message={message} onRetry={onRetry} />
    </section>
  );

  if (isPending) {
    return <SmallLoader />;
  }
  // The analyses come from Smogon (through GitHub): the rest of the page
  // works without them
  if (isError) {
    return emptySection(t(`pokemon.competitiveError`), () => refetch());
  }
  if (data.length === 0) {
    return emptySection(t(`pokemon.noCompetitive`));
  }

  const current = data.find((f) => f.id === selected) ?? data[0];

  return (
    <Tabs.Root
      className="TabsRootSection"
      id="competitive"
      value={current.id}
      onValueChange={setSelected}
    >
      <h3 className="h3">{t(`pokemon.competitive`)}</h3>
      <Tabs.List
        className="TabsList overflowX"
        aria-label={t(`pokemon.formats`)}
      >
        {data.map((f) => (
          <Tabs.Trigger key={f.id} className="TabsTrigger" value={f.id}>
            {f.label}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      {data.map((f) => (
        <Tabs.Content key={f.id} value={f.id}>
          <ul className={styles.list}>
            {f.overview && (
              <li>
                <h4 className="h4">{t(`pokemon.analysis`)}</h4>
                <SafeHtml
                  className={styles.desc}
                  html={textFormatting(f.overview)}
                />
              </li>
            )}
            {f.sets.map((set) => (
              <li key={set.name}>
                <h4 className="h4">{set.name}</h4>
                <SetSpecs set={set} />
                {set.description && (
                  <SafeHtml
                    className={styles.desc}
                    html={textFormatting(set.description)}
                  />
                )}
              </li>
            ))}
            {f.comments && (
              <li>
                <SafeHtml
                  className={styles.comment}
                  html={textFormatting(f.comments)}
                />
              </li>
            )}
          </ul>
        </Tabs.Content>
      ))}
    </Tabs.Root>
  );
}
