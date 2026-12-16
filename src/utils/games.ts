// The single source of truth for generations and games.
// When a new game or generation comes out, it only has to be added here: the
// Pokédex filters, the game menus, the default game of each Pokémon and
// location, and the Smogon format all derive from this table.

export interface IGame {
  // PokeAPI version (used by encounters and flavor texts), e.g. `red`
  name: string;
  // PokeAPI version group (used by moves and machines), e.g. `red-blue`
  versionGroup: string;
  label: string;
}

export interface IGeneration {
  // Smogon format, e.g. `gen1`
  value: string;
  label: string;
  // PokeAPI generation name, e.g. `generation-i`
  name: string;
  // National Pokédex numbers introduced by this generation
  firstPokemon: number;
  lastPokemon: number;
  games: IGame[];
  // The game shown by default for a Pokémon of this generation
  defaultGame: string;
  // The regions of this generation, with the game shown by default
  regions: Record<string, string>;
}

const game = (name: string, versionGroup: string, label: string): IGame => ({
  name,
  versionGroup,
  label,
});

export const generations: IGeneration[] = [
  {
    value: `gen1`,
    label: `Gen I`,
    name: `generation-i`,
    firstPokemon: 1,
    lastPokemon: 151,
    games: [
      game(`red`, `red-blue`, `Red`),
      game(`blue`, `red-blue`, `Blue`),
      game(`yellow`, `yellow`, `Yellow`),
    ],
    defaultGame: `yellow`,
    regions: { kanto: `yellow` },
  },
  {
    value: `gen2`,
    label: `Gen II`,
    name: `generation-ii`,
    firstPokemon: 152,
    lastPokemon: 251,
    games: [
      game(`gold`, `gold-silver`, `Gold`),
      game(`silver`, `gold-silver`, `Silver`),
      game(`crystal`, `crystal`, `Crystal`),
    ],
    defaultGame: `crystal`,
    regions: { johto: `crystal` },
  },
  {
    value: `gen3`,
    label: `Gen III`,
    name: `generation-iii`,
    firstPokemon: 252,
    lastPokemon: 386,
    games: [
      game(`ruby`, `ruby-sapphire`, `Ruby`),
      game(`sapphire`, `ruby-sapphire`, `Sapphire`),
      game(`emerald`, `emerald`, `Emerald`),
      game(`firered`, `firered-leafgreen`, `Fire Red`),
      game(`leafgreen`, `firered-leafgreen`, `Leaf Green`),
    ],
    defaultGame: `emerald`,
    regions: { hoenn: `emerald` },
  },
  {
    value: `gen4`,
    label: `Gen IV`,
    name: `generation-iv`,
    firstPokemon: 387,
    lastPokemon: 493,
    games: [
      game(`diamond`, `diamond-pearl`, `Diamond`),
      game(`pearl`, `diamond-pearl`, `Pearl`),
      game(`platinum`, `platinum`, `Platinum`),
      game(`heartgold`, `heartgold-soulsilver`, `Heart Gold`),
      game(`soulsilver`, `heartgold-soulsilver`, `Soul Silver`),
    ],
    defaultGame: `platinum`,
    regions: { sinnoh: `platinum` },
  },
  {
    value: `gen5`,
    label: `Gen V`,
    name: `generation-v`,
    firstPokemon: 494,
    lastPokemon: 649,
    games: [
      game(`black`, `black-white`, `Black`),
      game(`white`, `black-white`, `White`),
      game(`black-2`, `black-2-white-2`, `Black 2`),
      game(`white-2`, `black-2-white-2`, `White 2`),
    ],
    defaultGame: `black-2`,
    regions: { unova: `black-2` },
  },
  {
    value: `gen6`,
    label: `Gen VI`,
    name: `generation-vi`,
    firstPokemon: 650,
    lastPokemon: 721,
    games: [
      game(`x`, `x-y`, `X`),
      game(`y`, `x-y`, `Y`),
      game(`omega-ruby`, `omega-ruby-alpha-sapphire`, `Omega Ruby`),
      game(`alpha-sapphire`, `omega-ruby-alpha-sapphire`, `Alpha Sapphire`),
    ],
    defaultGame: `x`,
    regions: { kalos: `x` },
  },
  {
    value: `gen7`,
    label: `Gen VII`,
    name: `generation-vii`,
    firstPokemon: 722,
    lastPokemon: 809,
    games: [
      game(`sun`, `sun-moon`, `Sun`),
      game(`moon`, `sun-moon`, `Moon`),
      game(`ultra-sun`, `ultra-sun-ultra-moon`, `Ultra Sun`),
      game(`ultra-moon`, `ultra-sun-ultra-moon`, `Ultra Moon`),
      game(
        `lets-go-pikachu`,
        `lets-go-pikachu-lets-go-eevee`,
        `Let's Go Pikachu`,
      ),
      game(`lets-go-eevee`, `lets-go-pikachu-lets-go-eevee`, `Let's Go Eevee`),
    ],
    defaultGame: `ultra-sun`,
    regions: { alola: `ultra-sun` },
  },
  {
    value: `gen8`,
    label: `Gen VIII`,
    name: `generation-viii`,
    firstPokemon: 810,
    lastPokemon: 905,
    games: [
      game(`sword`, `sword-shield`, `Sword`),
      game(`shield`, `sword-shield`, `Shield`),
      game(
        `brilliant-diamond`,
        `brilliant-diamond-shining-pearl`,
        `Brilliant Diamond`,
      ),
      game(`shining-pearl`, `brilliant-diamond-shining-pearl`, `Shining Pearl`),
      game(`legends-arceus`, `legends-arceus`, `Legends Arceus`),
    ],
    defaultGame: `sword`,
    regions: { galar: `sword`, hisui: `legends-arceus` },
  },
  {
    value: `gen9`,
    label: `Gen IX`,
    name: `generation-ix`,
    firstPokemon: 906,
    lastPokemon: 1025,
    games: [
      game(`scarlet`, `scarlet-violet`, `Scarlet`),
      game(`violet`, `scarlet-violet`, `Violet`),
      game(`legends-za`, `legends-za`, `Legends Z-A`),
      game(`mega-dimension`, `mega-dimension`, `Mega Dimension`),
      game(`champions`, `champions`, `Champions`),
    ],
    defaultGame: `scarlet`,
    regions: { paldea: `scarlet` },
  },
];

// The National Pokédex number of the last Pokémon
export const LAST_POKEMON = generations[generations.length - 1].lastPokemon;

// Alternative forms (Mega, Alola...) have ids above this one
export const FORM_ID_START = 10000;

export const allGames: IGame[] = generations.flatMap((gen) => gen.games);

export const getGame = (name: string) => allGames.find((g) => g.name === name);

// `red-blue` -> `Red / Blue`
export const versionGroupLabel = (versionGroup: string) => {
  const games = allGames.filter((g) => g.versionGroup === versionGroup);
  return games.length > 0
    ? games.map((g) => g.label).join(` / `)
    : versionGroup.replace(/-/g, ` `);
};

export const getGenerationOfGame = (name: string) =>
  generations.find((gen) => gen.games.some((g) => g.name === name));

// The generation that introduced a Pokémon, from its National Pokédex number
export const getGenerationOfPokemon = (speciesId: number) =>
  generations.find(
    (gen) => speciesId >= gen.firstPokemon && speciesId <= gen.lastPokemon,
  );

// The regions in chronological order, with the game shown by default
export const regionGames: Record<string, string> = Object.assign(
  {},
  ...generations.map((gen) => gen.regions),
);
export const regionNames = Object.keys(regionGames);

// The games where a Pokémon can be found: those where it learns moves.
// `versionGroups` is empty when that is unknown (some forms have no moves):
// every game from the generation of the Pokémon is then considered available.
export const getAvailableGames = (
  speciesId: number,
  versionGroups: readonly string[],
): IGame[] => {
  if (versionGroups.length > 0) {
    return allGames.filter((g) => versionGroups.includes(g.versionGroup));
  }
  const first = getGenerationOfPokemon(speciesId);
  const firstIndex = first ? generations.indexOf(first) : 0;
  return generations.slice(firstIndex).flatMap((gen) => gen.games);
};

// The game shown by default on a Pokémon page: the default game of the
// generation that introduced it if it is in it, otherwise the first game of
// that generation (or the next ones) where it can be found
export const getDefaultGame = (
  speciesId: number,
  availableGames: readonly IGame[],
): IGame | undefined => {
  const first = getGenerationOfPokemon(speciesId);
  const firstIndex = first ? generations.indexOf(first) : 0;
  for (const gen of generations.slice(firstIndex)) {
    const games = gen.games.filter((g) => availableGames.includes(g));
    const preferred = games.find((g) => g.name === gen.defaultGame);
    if (preferred ?? games[0]) {
      return preferred ?? games[0];
    }
  }
  return availableGames[0];
};

// The species id is the last segment of the species URL (forms share the
// species of their base Pokémon)
export const getSpeciesId = (speciesUrl: string) =>
  Number(speciesUrl.replace(/\/$/, ``).split(`/`).pop());

// The moves of a Pokémon are most of its payload and are loaded separately:
// only keep the version groups where it learns some (see getAvailableGames)
// The Pokémon page only needs part of the Pokémon resource: its moves are
// loaded per game (/api/pokemon/[name]/moves), and of its sprites only the
// default ones and the official artwork are displayed. The full resource is
// mostly sprites of every game and moves: dropping them keeps the HTML small.
export const slimPokemon = <
  T extends {
    moves: { version_group_details: { version_group: { name: string } }[] }[];
    sprites: object;
    game_indices?: unknown[];
  },
>(
  pokemon: T,
): T & { version_groups: string[] } => {
  const sprites = pokemon.sprites as Record<string, unknown> & {
    other?: Record<string, unknown>;
  };
  return {
    ...pokemon,
    moves: [],
    game_indices: [],
    sprites: {
      ...Object.fromEntries(
        Object.entries(sprites).filter(
          ([, value]) => typeof value !== `object` || value === null,
        ),
      ),
      other: { 'official-artwork': sprites.other?.[`official-artwork`] },
      versions: {},
    } as T[`sprites`],
    version_groups: [
      ...new Set(
        pokemon.moves.flatMap((m) =>
          m.version_group_details.map((v) => v.version_group.name),
        ),
      ),
    ],
  };
};
