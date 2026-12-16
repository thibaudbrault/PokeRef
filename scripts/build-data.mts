// Generates the data of src/data from the CSV files of PokeAPI:
// - names-fr.json: the French names of the Pokémon, moves, abilities...
// - search.json: the index of the global search (the names of every Pokémon,
//   move, ability, type, item and location)
// Run `pnpm data` to update them (e.g. after a new game), and commit them.
import { writeFile } from 'node:fs/promises';

import { csvLoader, loadNames } from '@/server/csv';
import { isTypeName } from '@/utils/typeChart';

import type { SearchIndex } from '@/pages/api/search';

const OUT = new URL(`../src/data/`, import.meta.url);

const write = async (file: string, data: unknown) => {
  const text = `${JSON.stringify(data, null, 1)}\n`;
  await writeFile(new URL(file, OUT), text);
  console.log(`${file}: ${(text.length / 1024).toFixed(0)} KiB`);
};

// The keys sorted, so a new version of the data gives a readable diff
const sorted = (names: Record<string, Record<string, string>>) =>
  Object.fromEntries(
    Object.entries(names).map(([resource, entries]) => [
      resource,
      Object.fromEntries(
        Object.entries(entries).sort(([a], [b]) => a.localeCompare(b)),
      ),
    ]),
  );

const fetchCsv = csvLoader();
const identifiers = async (file: string) =>
  (await fetchCsv(file)).map((row) => row.identifier);

const [names, pokemon, move, ability, type, item, location] = await Promise.all(
  [
    loadNames(`fr`),
    identifiers(`pokemon`),
    identifiers(`moves`),
    identifiers(`abilities`),
    identifiers(`types`),
    identifiers(`items`),
    identifiers(`locations`),
  ],
);

const search: SearchIndex = {
  pokemon,
  move,
  ability,
  // PokeAPI also lists types without a page (Shadow, unknown...)
  type: type.filter(isTypeName),
  item,
  location,
};

await write(`names-fr.json`, sorted(names));
await write(`search.json`, search);
