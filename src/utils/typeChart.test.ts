import { describe, expect, it } from 'vitest';

import {
  damageMultiplier,
  defensiveProfile,
  isTypeName,
  offensiveCoverage,
  typeEffectiveness,
  TYPES,
} from './typeChart';

describe(`typeEffectiveness`, () => {
  it(`gives the multiplier of one type against another`, () => {
    expect(typeEffectiveness(`water`, `fire`)).toBe(2);
    expect(typeEffectiveness(`fire`, `water`)).toBe(0.5);
    expect(typeEffectiveness(`normal`, `ghost`)).toBe(0);
    expect(typeEffectiveness(`normal`, `normal`)).toBe(1);
  });

  it(`only uses the multipliers of the games`, () => {
    for (const attack of TYPES) {
      for (const defense of TYPES) {
        expect([0, 0.5, 1, 2]).toContain(typeEffectiveness(attack, defense));
      }
    }
  });

  it(`follows the Generation VI chart`, () => {
    // Steel no longer resists Ghost and Dark, Fairy exists
    expect(typeEffectiveness(`ghost`, `steel`)).toBe(1);
    expect(typeEffectiveness(`dark`, `steel`)).toBe(1);
    expect(typeEffectiveness(`dragon`, `fairy`)).toBe(0);
    expect(typeEffectiveness(`fairy`, `dragon`)).toBe(2);
  });
});

describe(`damageMultiplier`, () => {
  it(`multiplies the effectiveness against both types`, () => {
    expect(damageMultiplier(`rock`, [`fire`, `flying`])).toBe(4);
    expect(damageMultiplier(`fighting`, [`poison`, `flying`])).toBe(0.25);
    expect(damageMultiplier(`ground`, [`electric`, `flying`])).toBe(0);
    expect(damageMultiplier(`water`, [`water`, `ground`])).toBe(1);
  });
});

describe(`defensiveProfile`, () => {
  it(`lists every attacking type once`, () => {
    const profile = defensiveProfile([`steel`, `fairy`]);
    expect(profile.map((p) => p.type)).toEqual([...TYPES]);
    expect(profile.find((p) => p.type === `poison`)?.multiplier).toBe(0);
    expect(profile.find((p) => p.type === `ground`)?.multiplier).toBe(2);
  });
});

describe(`offensiveCoverage`, () => {
  it(`keeps the best multiplier of the attacking types`, () => {
    const coverage = offensiveCoverage([`ice`, `ground`]);
    const of = (type: string) =>
      coverage.find((c) => c.type === type)?.multiplier;
    expect(of(`dragon`)).toBe(2);
    expect(of(`flying`)).toBe(2);
    // Ice is resisted by Steel, Ground hits it super effectively
    expect(of(`steel`)).toBe(2);
    // Ground is resisted by Bug, Ice is not
    expect(of(`bug`)).toBe(1);
  });
});

describe(`isTypeName`, () => {
  it(`accepts the 18 types only`, () => {
    expect(isTypeName(`fire`)).toBe(true);
    expect(isTypeName(`shadow`)).toBe(false);
    expect(isTypeName(`unknown`)).toBe(false);
  });
});
