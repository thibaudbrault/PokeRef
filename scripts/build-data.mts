// Generates the data of src/data from the CSV files of PokeAPI:
// - names-fr.json: the French names of the Pokémon, moves, abilities...
// - search.json: the index of the global search (the names of every Pokémon,
//   move, ability, type, item and location)
// - moves.json: the English name, type and damage class of every move (team
//   builder: offensive coverage and Showdown export)
// Run `pnpm data` to update them (e.g. after a new game), and commit them.
import { writeFile } from 'node:fs/promises';

import { csvLoader, loadNames } from '@/server/csv';
import { isDamageClass, type MovesData } from '@/utils/moveData';
import { isTypeName } from '@/utils/typeChart';

import type { SearchIndex } from '@/pages/api/search';

const OUT = new URL(`../src/data/`, import.meta.url);

// One entry per line: readable diffs without the weight of the indentation
const compact = (data: Record<string, unknown>) =>
  `{\n${Object.entries(data)
    .map(([key, value]) => ` ${JSON.stringify(key)}: ${JSON.stringify(value)}`)
    .join(`,\n`)}\n}`;

const write = async (
  file: string,
  data: unknown,
  stringify = (value: unknown) => JSON.stringify(value, null, 1),
) => {
  const text = `${stringify(data)}\n`;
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

// slug -> [English name, type, damage class]
const ENGLISH = `9`;
const [moveRows, typeRows, classRows, moveNames] = await Promise.all([
  fetchCsv(`moves`),
  fetchCsv(`types`),
  fetchCsv(`move_damage_classes`),
  fetchCsv(`move_names`),
]);
const byId = (rows: Record<string, string>[]) =>
  new Map(rows.map((row) => [row.id, row.identifier]));
const typeById = byId(typeRows);
const classById = byId(classRows);
const englishName = new Map(
  moveNames
    .filter((row) => row.local_language_id === ENGLISH)
    .map((row) => [row.move_id, row.name]),
);
const moves: MovesData = Object.fromEntries(
  moveRows.flatMap((row) => {
    const moveType = typeById.get(row.type_id) ?? ``;
    const damageClass = classById.get(row.damage_class_id);
    // Shadow moves (Pokémon Colosseum) have no type of the type chart
    if (!isTypeName(moveType) || !isDamageClass(damageClass)) {
      return [];
    }
    return [
      [
        row.identifier,
        [englishName.get(row.id) ?? row.identifier, moveType, damageClass],
      ],
    ];
  }),
);

await write(`names-fr.json`, sorted(names));
await write(`moves.json`, moves, (value) => compact(value as MovesData));
await write(`search.json`, search);
