import { describe, expect, it } from 'vitest';

import {
  allGames,
  generations,
  getAvailableGames,
  getDefaultGame,
  getGenerationOfPokemon,
  getSpeciesId,
  versionGroupLabel,
} from './games';

describe(`generations`, () => {
  it(`cover the National Pokédex without gaps`, () => {
    generations.forEach((gen, i) => {
      expect(gen.firstPokemon).toBeLessThanOrEqual(gen.lastPokemon);
      if (i > 0) {
        expect(gen.firstPokemon).toBe(generations[i - 1].lastPokemon + 1);
      }
    });
  });

  it(`have a default game among their games`, () => {
    for (const gen of generations) {
      expect(gen.games.map((g) => g.name)).toContain(gen.defaultGame);
    }
  });

  it(`have unique game names`, () => {
    const names = allGames.map((g) => g.name);
    expect(new Set(names).size).toBe(names.length);
  });
});

describe(`getGenerationOfPokemon`, () => {
  it(`finds the generation that introduced a Pokémon`, () => {
    expect(getGenerationOfPokemon(25)?.value).toBe(`gen1`);
    expect(getGenerationOfPokemon(152)?.value).toBe(`gen2`);
    expect(getGenerationOfPokemon(906)?.value).toBe(`gen9`);
  });
});

describe(`getSpeciesId`, () => {
  it(`reads the id at the end of the URL`, () => {
    expect(getSpeciesId(`https://pokeapi.co/api/v2/pokemon-species/25/`)).toBe(
      25,
    );
  });
});

describe(`versionGroupLabel`, () => {
  it(`names the games of a version group`, () => {
    expect(versionGroupLabel(`red-blue`)).toBe(`Red / Blue`);
    expect(versionGroupLabel(`unknown-group`)).toBe(`unknown group`);
  });
});

describe(`getDefaultGame`, () => {
  it(`shows the default game of the generation of the Pokémon`, () => {
    const games = getAvailableGames(25, []);
    expect(getDefaultGame(25, games)?.name).toBe(generations[0].defaultGame);
  });

  it(`falls back on a later game when the Pokémon is not in it`, () => {
    const games = allGames.filter((g) => g.versionGroup === `sword-shield`);
    expect(getDefaultGame(25, games)?.versionGroup).toBe(`sword-shield`);
  });
});
