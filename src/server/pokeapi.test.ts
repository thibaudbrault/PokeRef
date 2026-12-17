import { afterEach, describe, expect, it, vi } from 'vitest';

import { isValidName } from './api';
import {
  getPokemonByNames,
  mapWithConcurrency,
  NotFoundError,
  siteLanguagesOnly,
} from './pokeapi';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe(`mapWithConcurrency`, () => {
  it(`keeps the order and caps the requests in flight`, async () => {
    let inFlight = 0;
    let maxInFlight = 0;
    const result = await mapWithConcurrency(
      [5, 1, 4, 2, 3],
      async (n) => {
        inFlight++;
        maxInFlight = Math.max(maxInFlight, inFlight);
        await new Promise((resolve) => setTimeout(resolve, n));
        inFlight--;
        return n * 10;
      },
      2,
    );
    expect(result).toEqual([50, 10, 40, 20, 30]);
    expect(maxInFlight).toBe(2);
  });
});

describe(`siteLanguagesOnly`, () => {
  it(`keeps the texts in the languages of the site`, () => {
    const resource = {
      name: `thunderbolt`,
      names: [
        { name: `Thunderbolt`, language: { name: `en` } },
        { name: `Tonnerre`, language: { name: `fr` } },
        { name: `10万ボルト`, language: { name: `ja` } },
      ],
      power: 90,
    };
    expect(siteLanguagesOnly(resource).names.map((n) => n.name)).toEqual([
      `Thunderbolt`,
      `Tonnerre`,
    ]);
    expect(siteLanguagesOnly(resource).power).toBe(90);
  });
});

const pokemon = (name: string) => ({
  id: 1,
  name,
  moves: [{ move: { name: `tackle` } }],
  sprites: { front_default: `${name}.png`, versions: {} },
  stats: [],
  types: [],
});

describe(`getPokemonByNames`, () => {
  it(`leaves out the Pokémon that do not exist`, async () => {
    vi.stubGlobal(
      `fetch`,
      vi.fn(async (url: string) =>
        url.endsWith(`/nope`)
          ? new Response(`Not Found`, { status: 404 })
          : Response.json(pokemon(url.split(`/`).pop() as string)),
      ),
    );
    const result = await getPokemonByNames([`pikachu`, `nope`, `eevee`]);
    expect(result.map((p) => p.name)).toEqual([`pikachu`, `eevee`]);
    // Without their moves
    expect(result[0].moves).toEqual([]);
  });

  it(`fails when PokeAPI fails`, async () => {
    vi.stubGlobal(
      `fetch`,
      vi.fn(async () => new Response(`Error`, { status: 500 })),
    );
    await expect(getPokemonByNames([`pikachu`])).rejects.toThrow(/500/);
    await expect(getPokemonByNames([`pikachu`])).rejects.not.toBeInstanceOf(
      NotFoundError,
    );
  });
});

describe(`isValidName`, () => {
  it(`accepts the names of PokeAPI only`, () => {
    expect(isValidName(`mr-mime`)).toBe(true);
    expect(isValidName(`../secret`)).toBe(false);
    expect(isValidName(`Pikachu`)).toBe(false);
    expect(isValidName(``)).toBe(false);
    expect(isValidName(undefined)).toBe(false);
  });
});
