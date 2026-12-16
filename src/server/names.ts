import fr from '@/data/names-fr.json';

// The names of the resources in another language than English (French
// only for now). They are generated from the PokeAPI data by `pnpm data`
// (see src/server/csv.ts) and kept in the repository: the site does not
// depend on GitHub to display them.

export const NAME_RESOURCES = [
  `pokemon`,
  `move`,
  `ability`,
  `item`,
  `type`,
  `location`,
  `version`,
  `region`,
  `stat`,
  `egg-group`,
  `growth-rate`,
  `habitat`,
  `nature`,
] as const;

export type NameResource = (typeof NAME_RESOURCES)[number];
export type Names = Record<NameResource, Record<string, string>>;

const NAMES: Record<string, Names> = { fr: fr as Names };

export const getNames = async (language: string) => {
  const names = NAMES[language];
  if (!names) {
    throw new Error(`Unknown language ${language}`);
  }
  return names;
};
