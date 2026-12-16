import { describe, expect, it } from 'vitest';

import { isNeutral, natureMultiplier, natures, STAT_NAMES } from './natures';

describe(`natures`, () => {
  it(`has the 25 natures, 5 of them neutral`, () => {
    expect(natures).toHaveLength(25);
    expect(natures.filter(isNeutral)).toHaveLength(5);
  });

  it(`has one nature for each pair of stats`, () => {
    for (const increased of STAT_NAMES) {
      for (const decreased of STAT_NAMES) {
        expect(
          natures.filter(
            (n) => n.increased === increased && n.decreased === decreased,
          ),
        ).toHaveLength(1);
      }
    }
  });

  it(`likes the flavor of the stat it raises`, () => {
    const adamant = natures.find((n) => n.name === `adamant`);
    expect(adamant).toMatchObject({
      increased: `attack`,
      decreased: `special-attack`,
      likes: `spicy`,
      dislikes: `dry`,
    });
  });
});

describe(`natureMultiplier`, () => {
  it(`raises a stat by 10% and lowers another by 10%`, () => {
    expect(natureMultiplier(`modest`, `special-attack`)).toBe(1.1);
    expect(natureMultiplier(`modest`, `attack`)).toBe(0.9);
    expect(natureMultiplier(`modest`, `speed`)).toBe(1);
  });

  it(`changes nothing for the neutral and unknown natures`, () => {
    expect(natureMultiplier(`hardy`, `attack`)).toBe(1);
    expect(natureMultiplier(`nope`, `attack`)).toBe(1);
  });
});
