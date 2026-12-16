// Splits the Smogon analyses and sets of every generation (published by
// pkmn/smogon) into a file per Pokémon: public/data/competitive/gen9/pikachu.json.
// The files are static: the CDN serves them, and the browser downloads the
// few KiB of one Pokémon instead of the analyses of a whole generation.
// Runs before `next build`; the files are not kept in the repository.
import { mkdir, rm, writeFile } from 'node:fs/promises';

import search from '@/data/search.json';
import {
  buildCompetitive,
  type RawAnalyses,
  type RawFormats,
  type RawSets,
} from '@/server/smogon';

const SMOGON_URL =
  process.env.SMOGON_DATA_URL ??
  `https://raw.githubusercontent.com/pkmn/smogon/main/data`;
const OUT = new URL(`../public/data/competitive/`, import.meta.url);
const GENERATIONS = [1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `gen${n}`);

const fetchData = async <T,>(path: string): Promise<T> => {
  const res = await fetch(`${SMOGON_URL}/${path}.json`);
  if (!res.ok) {
    throw new Error(`Could not load ${path}.json: ${res.status}`);
  }
  return (await res.json()) as T;
};

await rm(OUT, { recursive: true, force: true });
const formats = await fetchData<RawFormats>(`formats/index`);
let files = 0;
let bytes = 0;

// One generation at a time: the analyses of a generation weigh up to 15 MB
for (const generation of GENERATIONS) {
  const [analyses, sets] = await Promise.all([
    fetchData<RawAnalyses>(`analyses/${generation}`),
    fetchData<RawSets>(`sets/${generation}`),
  ]);
  const dir = new URL(`${generation}/`, OUT);
  await mkdir(dir, { recursive: true });
  let count = 0;
  for (const name of search.pokemon) {
    const data = buildCompetitive(name, analyses, sets, formats);
    if (data.length > 0) {
      const text = JSON.stringify(data);
      await writeFile(new URL(`${name}.json`, dir), text);
      count++;
      bytes += text.length;
    }
  }
  files += count;
  console.log(`Smogon ${generation}: ${count} Pokémon`);
}

console.log(
  `Smogon: ${files} files (${(bytes / 1024 / 1024).toFixed(1)} MiB) in public/data/competitive`,
);
