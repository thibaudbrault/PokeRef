import { describe, expect, it } from 'vitest';

import { buildCompetitive, type RawAnalyses, type RawSets } from './smogon';

const analyses: RawAnalyses = {
  Pikachu: {
    nfe: {
      overview: `<p>The mascot</p>`,
      comments: `<p>Thanks</p>`,
      sets: { 'Offensive Pivot': { description: `<p>Volt Switch</p>` } },
    },
    // No overview, no set: left out
    lc: { sets: {} },
  },
};

const sets: RawSets = {
  Pikachu: {
    nfe: {
      'Offensive Pivot': {
        moves: [`Thunderbolt`, [`Surf`, `Grass Knot`]],
        item: `Light Ball`,
        nature: `Timid`,
        evs: { spa: 252, spe: 252, spd: 4 },
      },
    },
    // Sets without an analysis are kept
    ubers: { Lead: { moves: [`Fake Out`] } },
  },
};

const formats = { nfe: `NFE`, ubers: `Ubers` };

describe(`buildCompetitive`, () => {
  it(`gathers the analyses and the sets of a Pokémon`, () => {
    expect(buildCompetitive(`pikachu`, analyses, sets, formats)).toEqual([
      {
        id: `nfe`,
        label: `NFE`,
        overview: `<p>The mascot</p>`,
        comments: `<p>Thanks</p>`,
        sets: [
          {
            name: `Offensive Pivot`,
            description: `<p>Volt Switch</p>`,
            moves: [`Thunderbolt`, [`Surf`, `Grass Knot`]],
            item: `Light Ball`,
            nature: `Timid`,
            evs: { spa: 252, spe: 252, spd: 4 },
          },
        ],
      },
      {
        id: `ubers`,
        label: `Ubers`,
        overview: undefined,
        comments: undefined,
        sets: [
          {
            name: `Lead`,
            description: undefined,
            moves: [`Fake Out`],
          },
        ],
      },
    ]);
  });

  it(`finds the Pokémon by its Smogon name`, () => {
    const data = { 'Iron Hands': { ou: { overview: `<p>Bulky</p>` } } };
    expect(buildCompetitive(`iron-hands`, data, {}, {})).toEqual([
      expect.objectContaining({ id: `ou`, label: `OU` }),
    ]);
  });

  it(`is empty for a Pokémon without analyses`, () => {
    expect(buildCompetitive(`magikarp`, analyses, sets, formats)).toEqual([]);
  });
});
