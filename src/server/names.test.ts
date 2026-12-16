import { describe, expect, it } from 'vitest';

import { parseCsv } from './names';

describe(`parseCsv`, () => {
  it(`reads the rows by the names of the columns`, () => {
    expect(parseCsv(`id,name\n1,Bulbizarre\n2,Herbizarre\n`)).toEqual([
      { id: `1`, name: `Bulbizarre` },
      { id: `2`, name: `Herbizarre` },
    ]);
  });

  it(`reads the quoted fields`, () => {
    const csv = `id,text\n1,"Une attaque, puis ""rien"""\n2,"Deux\nlignes"\n`;
    expect(parseCsv(csv)).toEqual([
      { id: `1`, text: `Une attaque, puis "rien"` },
      { id: `2`, text: `Deux\nlignes` },
    ]);
  });

  it(`reads Windows line breaks and a missing final one`, () => {
    expect(parseCsv(`a,b\r\n1,2\r\n3,4`)).toEqual([
      { a: `1`, b: `2` },
      { a: `3`, b: `4` },
    ]);
  });

  it(`fills the missing fields`, () => {
    expect(parseCsv(`a,b\n1\n`)).toEqual([{ a: `1`, b: `` }]);
  });
});
