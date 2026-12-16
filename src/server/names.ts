// The names of the resources in another language than English.
// PokeAPI publishes its translations as CSV files: a handful of files give the
// names of every Pokémon, move, ability... where the REST API would need one
// request per resource.

const CSV_URL =
  process.env.POKEAPI_CSV_URL ??
  `https://raw.githubusercontent.com/PokeAPI/pokeapi/master/data/v2/csv`;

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

// Minimal RFC 4180 parser: quoted fields can contain commas, quotes and line
// breaks
export const parseCsv = (text: string): Record<string, string>[] => {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = ``;
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (quoted) {
      if (char === `"` && text[i + 1] === `"`) {
        field += `"`;
        i++;
      } else if (char === `"`) {
        quoted = false;
      } else {
        field += char;
      }
    } else if (char === `"`) {
      quoted = true;
    } else if (char === `,`) {
      row.push(field);
      field = ``;
    } else if (char === `\n` || char === `\r`) {
      if (char === `\r` && text[i + 1] === `\n`) {
        i++;
      }
      row.push(field);
      rows.push(row);
      row = [];
      field = ``;
    } else {
      field += char;
    }
  }
  if (field || row.length) {
    row.push(field);
    rows.push(row);
  }
  const [header, ...data] = rows.filter((r) => r.length > 1 || r[0]);
  return data.map((r) =>
    Object.fromEntries(header.map((key, i) => [key, r[i] ?? ``])),
  );
};

type Csv = (file: string) => Promise<Record<string, string>[]>;

// Each file is downloaded once per load, even if several tables use it
const csvLoader = (): Csv => {
  const files = new Map<string, Promise<Record<string, string>[]>>();
  return (file) => {
    if (!files.has(file)) {
      files.set(
        file,
        fetch(`${CSV_URL}/${file}.csv`).then(async (res) => {
          if (!res.ok) {
            throw new Error(`Could not load ${file}.csv: ${res.status}`);
          }
          return parseCsv(await res.text());
        }),
      );
    }
    return files.get(file) as Promise<Record<string, string>[]>;
  };
};

// slug -> name, for a resource whose names are in `<table>_names.csv`
const namesOf = async (
  fetchCsv: Csv,
  languageId: string,
  table: string,
  namesTable: string,
  idColumn: string,
) => {
  const [resources, names] = await Promise.all([
    fetchCsv(table),
    fetchCsv(namesTable),
  ]);
  const byId = new Map(
    names
      .filter((n) => n.local_language_id === languageId && n.name)
      .map((n) => [n[idColumn], n.name]),
  );
  return Object.fromEntries(
    resources
      .filter((r) => byId.has(r.id))
      .map((r) => [r.identifier, byId.get(r.id) as string]),
  );
};

// Pokémon: the name of their form when it has one (e.g. "Raichu d'Alola"),
// otherwise the name of their species
const pokemonNames = async (fetchCsv: Csv, languageId: string) => {
  const [species, pokemon, forms, formNames] = await Promise.all([
    namesOf(
      fetchCsv,
      languageId,
      `pokemon_species`,
      `pokemon_species_names`,
      `pokemon_species_id`,
    ),
    fetchCsv(`pokemon`),
    fetchCsv(`pokemon_forms`),
    fetchCsv(`pokemon_form_names`),
  ]);
  const speciesSlugById = new Map(
    (await fetchCsv(`pokemon_species`)).map((s) => [s.id, s.identifier]),
  );
  const formNameByPokemonId = new Map<string, string>();
  const formById = new Map(forms.map((f) => [f.id, f]));
  formNames
    .filter((f) => f.local_language_id === languageId && f.pokemon_name)
    .forEach((f) => {
      const form = formById.get(f.pokemon_form_id);
      if (form && form.is_default === `1`) {
        formNameByPokemonId.set(form.pokemon_id, f.pokemon_name);
      }
    });
  return Object.fromEntries(
    pokemon.flatMap((p) => {
      const name =
        formNameByPokemonId.get(p.id) ??
        species[speciesSlugById.get(p.species_id) ?? ``];
      return name ? [[p.identifier, name]] : [];
    }),
  );
};

const loadNames = async (language: string): Promise<Names> => {
  const fetchCsv = csvLoader();
  const languages = await fetchCsv(`languages`);
  const languageId = languages.find((l) => l.identifier === language)?.id;
  if (!languageId) {
    throw new Error(`Unknown language ${language}`);
  }
  const [
    pokemon,
    move,
    ability,
    item,
    type,
    location,
    version,
    region,
    stat,
    eggGroup,
    growthRate,
    habitat,
    nature,
  ] = await Promise.all([
    pokemonNames(fetchCsv, languageId),
    namesOf(fetchCsv, languageId, `moves`, `move_names`, `move_id`),
    namesOf(fetchCsv, languageId, `abilities`, `ability_names`, `ability_id`),
    namesOf(fetchCsv, languageId, `items`, `item_names`, `item_id`),
    namesOf(fetchCsv, languageId, `types`, `type_names`, `type_id`),
    namesOf(fetchCsv, languageId, `locations`, `location_names`, `location_id`),
    namesOf(fetchCsv, languageId, `versions`, `version_names`, `version_id`),
    namesOf(fetchCsv, languageId, `regions`, `region_names`, `region_id`),
    namesOf(fetchCsv, languageId, `stats`, `stat_names`, `stat_id`),
    namesOf(
      fetchCsv,
      languageId,
      `egg_groups`,
      `egg_group_prose`,
      `egg_group_id`,
    ),
    namesOf(
      fetchCsv,
      languageId,
      `growth_rates`,
      `growth_rate_prose`,
      `growth_rate_id`,
    ),
    namesOf(
      fetchCsv,
      languageId,
      `pokemon_habitats`,
      `pokemon_habitat_names`,
      `pokemon_habitat_id`,
    ),
    namesOf(fetchCsv, languageId, `natures`, `nature_names`, `nature_id`),
  ]);
  return {
    pokemon,
    move,
    ability,
    item,
    type,
    location,
    version,
    region,
    stat,
    'egg-group': eggGroup,
    'growth-rate': growthRate,
    habitat,
    nature,
  };
};

// Loaded once per server instance and day
const cache = new Map<string, { promise: Promise<Names>; time: number }>();
const ONE_DAY = 24 * 60 * 60 * 1000;

export const getNames = (language: string) => {
  const hit = cache.get(language);
  if (hit && Date.now() - hit.time < ONE_DAY) {
    return hit.promise;
  }
  const promise = loadNames(language);
  cache.set(language, { promise, time: Date.now() });
  // A failure must not be cached
  promise.catch(() => cache.delete(language));
  return promise;
};
