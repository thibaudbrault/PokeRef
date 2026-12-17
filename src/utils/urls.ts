// Can point to another PokeAPI instance (e.g. a local one for tests)
export const BASE_URL =
  process.env.NEXT_PUBLIC_POKEAPI_URL ?? `https://pokeapi.co/api/v2`;

export const Limit = {
  // PokeAPI returns every resource of a list when the limit is above their
  // number: no count to keep up to date when new games come out
  ALL: 100000,
} as const;
