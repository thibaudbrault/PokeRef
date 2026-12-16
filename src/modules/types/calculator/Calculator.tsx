import * as Tabs from '@radix-ui/react-tabs';
import { useRouter } from 'next/router';

import { useNames, useTranslation } from '@/i18n';
import {
  defensiveProfile,
  isTypeName,
  offensiveCoverage,
  type TypeName,
} from '@/utils';

import styles from './Calculator.module.scss';
import { Results } from './Results';
import { TypePicker } from './TypePicker';

type Mode = `defense` | `offense`;

// The selected types are in the URL (?types=fire,flying) so a result can be
// shared, and so other pages can link to it (e.g. the types of a Pokémon)
const typesParam = (value: string | string[] | undefined, max: number) =>
  String(value ?? ``)
    .split(`,`)
    .filter(isTypeName)
    .filter((type, index, all) => all.indexOf(type) === index)
    .slice(0, max);

const typesWith = (
  list: { type: TypeName; multiplier: number }[],
  multiplier: number,
) => list.filter((t) => t.multiplier === multiplier).map((t) => t.type);

export function Calculator() {
  const { t } = useTranslation();
  const names = useNames();
  const router = useRouter();
  const mode: Mode = router.query.mode === `offense` ? `offense` : `defense`;
  const defense = typesParam(router.query.types, 2);
  const offense = typesParam(router.query.attack, 4);

  const setQuery = (query: Record<string, string | undefined>) => {
    const next = { ...router.query, ...query };
    router.replace(
      {
        query: Object.fromEntries(
          Object.entries(next).filter(([, value]) => value),
        ),
      },
      undefined,
      { shallow: true, scroll: false },
    );
  };

  const profile = defensiveProfile(defense);
  const coverage = offensiveCoverage(offense);

  return (
    <Tabs.Root
      className="TabsRootSection"
      value={mode}
      onValueChange={(value) =>
        setQuery({ mode: value === `offense` ? value : undefined })
      }
    >
      <Tabs.List className="TabsList" aria-label={t(`calculator.tabs`)}>
        <Tabs.Trigger className="TabsTrigger" value="defense">
          {t(`calculator.defense`)}
        </Tabs.Trigger>
        <Tabs.Trigger className="TabsTrigger" value="offense">
          {t(`calculator.offense`)}
        </Tabs.Trigger>
      </Tabs.List>

      <Tabs.Content value="defense">
        <p className={styles.intro}>{t(`calculator.defenseIntro`)}</p>
        <TypePicker
          label={t(`calculator.defending`)}
          selected={defense}
          max={2}
          onChange={(types) => setQuery({ types: types.join(`,`) })}
        />
        {defense.length > 0 && (
          <Results
            title={t(`calculator.damageTaken`, {
              types: defense.map((type) => names(`type`, type)).join(` / `),
            })}
            groups={[
              { label: t(`calculator.veryWeak`), types: typesWith(profile, 4) },
              { label: t(`calculator.weak`), types: typesWith(profile, 2) },
              { label: t(`calculator.neutral`), types: typesWith(profile, 1) },
              {
                label: t(`calculator.resists`),
                types: typesWith(profile, 0.5),
              },
              {
                label: t(`calculator.stronglyResists`),
                types: typesWith(profile, 0.25),
              },
              { label: t(`calculator.immune`), types: typesWith(profile, 0) },
            ]}
          />
        )}
      </Tabs.Content>

      <Tabs.Content value="offense">
        <p className={styles.intro}>{t(`calculator.offenseIntro`)}</p>
        <TypePicker
          label={t(`calculator.attacking`)}
          selected={offense}
          max={4}
          onChange={(types) => setQuery({ attack: types.join(`,`) })}
        />
        {offense.length > 0 && (
          <Results
            title={t(`calculator.bestDamage`)}
            groups={[
              {
                label: t(`calculator.superEffective`),
                types: typesWith(coverage, 2),
              },
              { label: t(`calculator.neutral`), types: typesWith(coverage, 1) },
              {
                label: t(`calculator.notVeryEffective`),
                types: typesWith(coverage, 0.5),
              },
              {
                label: t(`calculator.noEffect`),
                types: typesWith(coverage, 0),
              },
            ]}
          />
        )}
      </Tabs.Content>
    </Tabs.Root>
  );
}
