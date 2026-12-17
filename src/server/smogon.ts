import {
  smogonName,
  type CompetitiveFormat,
  type CompetitiveSet,
} from '@/utils/competitive';

// The Smogon analyses and sets published by pkmn/smogon. A file holds every
// Pokémon of a generation (the analyses of Gen 9 weigh 9 MB): the build
// splits them into a small file per Pokémon (scripts/build-smogon.mts).

type RawSet = Omit<CompetitiveSet, `name` | `description`>;

// Pokémon -> format -> set name -> set
export type RawSets = Record<string, Record<string, Record<string, RawSet>>>;

// Pokémon -> format -> analysis
export type RawAnalyses = Record<
  string,
  Record<
    string,
    {
      overview?: string;
      comments?: string;
      sets?: Record<string, { description?: string }>;
    }
  >
>;

// Format -> label (`ou` -> `OU`)
export type RawFormats = Record<string, string>;

// The analyses and sets of a Pokémon in every format, the formats in the
// order of the analyses
export const buildCompetitive = (
  name: string,
  analyses: RawAnalyses,
  sets: RawSets,
  formats: RawFormats,
): CompetitiveFormat[] => {
  const key = smogonName(name);
  const pokemonAnalyses = analyses[key] ?? {};
  const pokemonSets = sets[key] ?? {};
  const ids = [
    ...new Set([...Object.keys(pokemonAnalyses), ...Object.keys(pokemonSets)]),
  ];
  return ids
    .map((id) => {
      const analysis = pokemonAnalyses[id] ?? {};
      const formatSets = pokemonSets[id] ?? {};
      return {
        id,
        label: formats[id] ?? id.toUpperCase(),
        overview: analysis.overview || undefined,
        comments: analysis.comments || undefined,
        sets: Object.entries(formatSets).map(([setName, set]) => ({
          ...set,
          name: setName,
          moves: set.moves ?? [],
          description: analysis.sets?.[setName]?.description || undefined,
        })),
      };
    })
    .filter((f) => f.overview || f.comments || f.sets.length > 0);
};
