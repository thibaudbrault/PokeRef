// Can point to another PokeAPI instance (e.g. a local one for tests)
export const BASE_URL =
  process.env.NEXT_PUBLIC_POKEAPI_URL ?? `https://pokeapi.co/api/v2`;

export const Limit = {
  ITEMS: 2051,
  BERRIES: 66,
  ENCOUNTER: {
    CONDITION: 67,
    METHOD: 31,
  },
  MOVES: {
    INDEX: 922,
    AILMENT: 22,
  },
  LOCATIONS: 850,
  MACHINES: 1700,
  ABILITIES: 363,
  POKEMON: 1017,
  REGIONS: 10,
  TYPES: 18,
} as const;
