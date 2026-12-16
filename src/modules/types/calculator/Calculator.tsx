import * as Tabs from '@radix-ui/react-tabs';
import { useRouter } from 'next/router';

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
      <Tabs.List
        className="TabsList"
        aria-label="Switch between defense and offense"
      >
        <Tabs.Trigger className="TabsTrigger" value="defense">
          Defense
        </Tabs.Trigger>
        <Tabs.Trigger className="TabsTrigger" value="offense">
          Offense
        </Tabs.Trigger>
      </Tabs.List>

      <Tabs.Content value="defense">
        <p className={styles.intro}>
          Pick the types of a Pokémon to see how much damage each attacking type
          deals to it.
        </p>
        <TypePicker
          label="Defending types (up to 2)"
          selected={defense}
          max={2}
          onChange={(types) => setQuery({ types: types.join(`,`) })}
        />
        {defense.length > 0 && (
          <Results
            title={`Damage taken by a ${defense.join(` / `)} Pokémon`}
            groups={[
              { label: `4× (very weak)`, types: typesWith(profile, 4) },
              { label: `2× (weak)`, types: typesWith(profile, 2) },
              { label: `1×`, types: typesWith(profile, 1) },
              { label: `½× (resists)`, types: typesWith(profile, 0.5) },
              {
                label: `¼× (strongly resists)`,
                types: typesWith(profile, 0.25),
              },
              { label: `0× (immune)`, types: typesWith(profile, 0) },
            ]}
          />
        )}
      </Tabs.Content>

      <Tabs.Content value="offense">
        <p className={styles.intro}>
          Pick the types of the moves of a Pokémon to see which types they hit
          super effectively, and which ones none of them does.
        </p>
        <TypePicker
          label="Attacking types (up to 4)"
          selected={offense}
          max={4}
          onChange={(types) => setQuery({ attack: types.join(`,`) })}
        />
        {offense.length > 0 && (
          <Results
            title="Best damage against each type"
            groups={[
              { label: `2× (super effective)`, types: typesWith(coverage, 2) },
              { label: `1×`, types: typesWith(coverage, 1) },
              {
                label: `½× (not very effective)`,
                types: typesWith(coverage, 0.5),
              },
              { label: `0× (no effect)`, types: typesWith(coverage, 0) },
            ]}
          />
        )}
      </Tabs.Content>
    </Tabs.Root>
  );
}
