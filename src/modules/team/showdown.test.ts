import { describe, expect, it } from 'vitest';

import { formatMember, isTeamEntry, parseMember } from './members';
import {
  exportShowdown,
  importShowdown,
  showdownIndex,
  toID,
} from './showdown';

import type { MovesData } from '@/utils/moveData';

const moves: MovesData = {
  earthquake: [`Earthquake`, `ground`, `physical`],
  'dragon-claw': [`Dragon Claw`, `dragon`, `physical`],
  'u-turn': [`U-turn`, `bug`, `physical`],
  'kings-shield': [`King’s Shield`, `steel`, `status`],
  'hidden-power': [`Hidden Power`, `normal`, `special`],
  'swords-dance': [`Swords Dance`, `normal`, `status`],
};
const pokemon = [
  `garchomp`,
  `mr-mime`,
  `giratina-altered`,
  `giratina-origin`,
  `aegislash-shield`,
  `rotom`,
  `rotom-wash`,
];
const index = showdownIndex(pokemon, moves);

describe(`team members`, () => {
  it(`reads and writes the Pokémon and its moves`, () => {
    expect(parseMember(`garchomp.earthquake.u-turn`)).toEqual({
      name: `garchomp`,
      moves: [`earthquake`, `u-turn`],
    });
    expect(formatMember({ name: `garchomp`, moves: [] })).toBe(`garchomp`);
  });

  it(`accepts at most 4 moves`, () => {
    expect(isTeamEntry(`garchomp.a.b.c.d`)).toBe(true);
    expect(isTeamEntry(`garchomp.a.b.c.d.e`)).toBe(false);
    expect(isTeamEntry(`Garchomp`)).toBe(false);
    expect(isTeamEntry(`garchomp..a`)).toBe(false);
  });
});

describe(`Showdown`, () => {
  it(`makes Showdown identifiers`, () => {
    expect(toID(`Mr. Mime`)).toBe(`mrmime`);
    expect(toID(`King's Shield`)).toBe(`kingsshield`);
  });

  it(`exports the species and the moves`, () => {
    expect(
      exportShowdown(
        [
          { name: `garchomp`, moves: [`earthquake`, `u-turn`] },
          { name: `aegislash-shield`, moves: [`kings-shield`] },
          { name: `mr-mime`, moves: [] },
        ],
        moves,
      ),
    ).toBe(
      `Garchomp\n- Earthquake\n- U-turn\n\nAegislash\n- King's Shield\n\nMr. Mime`,
    );
  });

  it(`imports a team written by Showdown`, () => {
    const text = `=== [gen9ou] Test ===

Chompy (Garchomp) (F) @ Rocky Helmet
Ability: Rough Skin
EVs: 252 Atk / 4 SpD / 252 Spe
Jolly Nature
- Swords Dance
- Earthquake
- Dragon Claw
- Hidden Power [Fire]

Giratina @ Leftovers
- U-turn

Rotom-Wash
- Thunderbolt

Missingno
- Earthquake
`;
    expect(importShowdown(text, index)).toEqual({
      members: [
        {
          name: `garchomp`,
          moves: [`swords-dance`, `earthquake`, `dragon-claw`, `hidden-power`],
        },
        { name: `giratina-altered`, moves: [`u-turn`] },
        { name: `rotom-wash`, moves: [] },
      ],
      unknown: [`Thunderbolt`, `Missingno`],
    });
  });

  it(`reads back its own export`, () => {
    const team = [
      { name: `aegislash-shield`, moves: [`kings-shield`] },
      { name: `mr-mime`, moves: [`u-turn`] },
    ];
    expect(importShowdown(exportShowdown(team, moves), index).members).toEqual(
      team,
    );
  });
});
