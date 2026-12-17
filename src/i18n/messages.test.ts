import { describe, expect, it } from 'vitest';

import { en } from './en';
import { fr } from './fr';
import { localizedEntries, pickLocalized } from './locales';

const placeholders = (message: string) =>
  [...message.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

describe(`messages`, () => {
  it(`are all translated into French`, () => {
    expect(Object.keys(fr).sort()).toEqual(Object.keys(en).sort());
    for (const [key, message] of Object.entries(fr)) {
      expect(message, key).not.toBe(``);
    }
  });

  it(`use the same placeholders in both languages`, () => {
    for (const key of Object.keys(en) as (keyof typeof en)[]) {
      expect(placeholders(fr[key]), key).toEqual(placeholders(en[key]));
    }
  });
});

const entries = [
  { text: `Hello`, language: { name: `en` }, game: `red` },
  { text: `Bonjour`, language: { name: `fr` }, game: `red` },
  { text: `Hi`, language: { name: `en` }, game: `blue` },
];

describe(`pickLocalized`, () => {
  it(`picks the entry of the language`, () => {
    expect(pickLocalized(entries, `fr`)?.text).toBe(`Bonjour`);
  });

  it(`falls back on English`, () => {
    expect(pickLocalized(entries, `fr`, (e) => e.game === `blue`)?.text).toBe(
      `Hi`,
    );
    expect(pickLocalized(entries, `de`)?.text).toBe(`Hello`);
    expect(pickLocalized(undefined, `fr`)).toBeUndefined();
  });
});

describe(`localizedEntries`, () => {
  it(`keeps the entries of the language, or else the English ones`, () => {
    expect(localizedEntries(entries, `fr`).map((e) => e.text)).toEqual([
      `Bonjour`,
    ]);
    expect(localizedEntries(entries, `de`).map((e) => e.text)).toEqual([
      `Hello`,
      `Hi`,
    ]);
  });
});
