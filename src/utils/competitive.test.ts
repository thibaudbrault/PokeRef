import { describe, expect, it } from 'vitest';

import { formatEvs, formatOptions, smogonName } from './competitive';

describe(`smogonName`, () => {
  it.each([
    [`pikachu`, `Pikachu`],
    [`charizard-mega-x`, `Charizard-Mega-X`],
    [`raichu-alola`, `Raichu-Alola`],
    [`giratina-altered`, `Giratina`],
    [`urshifu-single-strike`, `Urshifu`],
    [`urshifu-rapid-strike`, `Urshifu-Rapid-Strike`],
    [`iron-hands`, `Iron Hands`],
    [`tapu-koko`, `Tapu Koko`],
    [`ho-oh`, `Ho-Oh`],
    [`chi-yu`, `Chi-Yu`],
    [`kommo-o`, `Kommo-o`],
    [`mr-mime`, `Mr. Mime`],
    [`farfetchd-galar`, `Farfetch’d-Galar`],
    [`tauros-paldea-blaze-breed`, `Tauros-Paldea-Blaze`],
    [`ogerpon-wellspring-mask`, `Ogerpon-Wellspring`],
    [`zygarde-10-power-construct`, `Zygarde-10%`],
  ])(`%s is %s`, (name, expected) => {
    expect(smogonName(name)).toBe(expected);
  });
});

describe(`formatOptions`, () => {
  it(`joins the options`, () => {
    expect(formatOptions(`Leftovers`)).toBe(`Leftovers`);
    expect(formatOptions([`Choice Band`, `Choice Scarf`])).toBe(
      `Choice Band / Choice Scarf`,
    );
    expect(formatOptions(undefined)).toBe(``);
  });
});

describe(`formatEvs`, () => {
  it(`writes the EVs in the order of the stats`, () => {
    expect(formatEvs({ spe: 252, atk: 252, spd: 4 })).toBe(
      `252 Atk / 4 SpD / 252 Spe`,
    );
  });

  it(`separates several spreads`, () => {
    expect(formatEvs([{ hp: 252, def: 252 }, { hp: 248 }])).toBe(
      `252 HP / 252 Def or 248 HP`,
    );
  });

  it(`is empty without EVs`, () => {
    expect(formatEvs(undefined)).toBe(``);
    expect(formatEvs({})).toBe(``);
  });
});
