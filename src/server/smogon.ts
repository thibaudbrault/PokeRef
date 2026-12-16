import {
  smogonName,
  type CompetitiveFormat,
  type CompetitiveSet,
} from '@/utils/competitive';

// The Smogon analyses and sets published by pkmn/smogon. A file holds every
// Pokémon of a generation (the analyses of Gen 9 weigh 9 MB): the server
// loads it once and sends only the Pokémon asked for.
const SMOGON_URL =
  process.env.SMOGON_DATA_URL ??
  `https://raw.githubusercontent.com/pkmn/smogon/main/data`;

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

const fetchData = async <T>(path: string): Promise<T> => {
  const res = await fetch(`${SMOGON_URL}/${path}.json`);
  if (!res.ok) {
    throw new Error(`Could not load ${path}: ${res.status}`);
  }
  return (await res.json()) as T;
};

type Generation = {
  analyses: RawAnalyses;
  sets: RawSets;
  formats: RawFormats;
};

// Loaded once per server instance and day
const cache = new Map<string, { promise: Promise<Generation>; time: number }>();
const ONE_DAY = 24 * 60 * 60 * 1000;

const loadGeneration = (generation: string) => {
  const hit = cache.get(generation);
  if (hit && Date.now() - hit.time < ONE_DAY) {
    return hit.promise;
  }
  const promise = Promise.all([
    fetchData<RawAnalyses>(`analyses/${generation}`),
    fetchData<RawSets>(`sets/${generation}`),
    fetchData<RawFormats>(`formats/index`),
  ]).then(([analyses, sets, formats]) => ({ analyses, sets, formats }));
  cache.set(generation, { promise, time: Date.now() });
  // A failure must not be cached
  promise.catch(() => cache.delete(generation));
  return promise;
};

export const getCompetitive = async (name: string, generation: string) => {
  const { analyses, sets, formats } = await loadGeneration(generation);
  return buildCompetitive(name, analyses, sets, formats);
};
