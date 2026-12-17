// The competitive analyses and sets of a Pokémon, from Smogon (published by
// pkmn/smogon). The server keeps only what the page displays: see
// src/server/smogon.ts.

// One value, or several options (`Choice Band / Choice Scarf`)
export type OneOrMore<T> = T | T[];

export type StatKey = `hp` | `atk` | `def` | `spa` | `spd` | `spe`;

export type Spread = Partial<Record<StatKey, number>>;

export interface CompetitiveSet {
  name: string;
  description?: string;
  moves: OneOrMore<string>[];
  item?: OneOrMore<string>;
  ability?: OneOrMore<string>;
  nature?: OneOrMore<string>;
  evs?: OneOrMore<Spread>;
  teratypes?: OneOrMore<string>;
}

export interface CompetitiveFormat {
  // `ou`, `uu`, `doublesou`...
  id: string;
  // `OU`, `UU`, `Doubles OU`...
  label: string;
  overview?: string;
  comments?: string;
  sets: CompetitiveSet[];
}

const STAT_LABELS: Record<StatKey, string> = {
  hp: `HP`,
  atk: `Atk`,
  def: `Def`,
  spa: `SpA`,
  spd: `SpD`,
  spe: `Spe`,
};

const STAT_ORDER = Object.keys(STAT_LABELS) as StatKey[];

// `Choice Band / Choice Scarf`
export const formatOptions = (value?: OneOrMore<string>) =>
  value === undefined ? `` : [value].flat().join(` / `);

// `252 Atk / 4 SpD / 252 Spe`, the way Smogon writes the EVs. Several spreads
// are separated by `or`.
export const formatEvs = (evs?: OneOrMore<Spread>) =>
  [evs ?? []]
    .flat()
    .map((spread) =>
      STAT_ORDER.filter((stat) => spread[stat])
        .map((stat) => `${spread[stat]} ${STAT_LABELS[stat]}`)
        .join(` / `),
    )
    .filter(Boolean)
    .join(` or `);

// The PokeAPI names written differently by Smogon
const SMOGON_NAMES: Record<string, string> = {
  'mr-mime': `Mr. Mime`,
  'mr-mime-galar': `Mr. Mime-Galar`,
  'mime-jr': `Mime Jr.`,
  'mr-rime': `Mr. Rime`,
  'type-null': `Type: Null`,
  farfetchd: `Farfetch’d`,
  'farfetchd-galar': `Farfetch’d-Galar`,
  sirfetchd: `Sirfetch’d`,
  'jangmo-o': `Jangmo-o`,
  'hakamo-o': `Hakamo-o`,
  'kommo-o': `Kommo-o`,
  'oricorio-pau': `Oricorio-Pa'u`,
  'zygarde-10': `Zygarde-10%`,
  'zygarde-10-power-construct': `Zygarde-10%`,
  'greninja-battle-bond': `Greninja-Bond`,
  'necrozma-dusk': `Necrozma-Dusk-Mane`,
  'necrozma-dawn': `Necrozma-Dawn-Wings`,
  'indeedee-female': `Indeedee-F`,
  'meowstic-female': `Meowstic-F`,
  'basculegion-female': `Basculegion-F`,
  'oinkologne-female': `Oinkologne-F`,
  'maushold-family-of-four': `Maushold-Four`,
  'tauros-paldea-combat-breed': `Tauros-Paldea-Combat`,
  'tauros-paldea-blaze-breed': `Tauros-Paldea-Blaze`,
  'tauros-paldea-aqua-breed': `Tauros-Paldea-Aqua`,
  'ogerpon-wellspring-mask': `Ogerpon-Wellspring`,
  'ogerpon-hearthflame-mask': `Ogerpon-Hearthflame`,
  'ogerpon-cornerstone-mask': `Ogerpon-Cornerstone`,
  'nidoran-f': `Nidoran-F`,
  'nidoran-m': `Nidoran-M`,
  // Written with combining accents in the Smogon data
  flabebe: `Flabe\u0301be\u0301`,
  'eiscue-ice': `Eiscue`,
};

// The forms that Smogon names after the base Pokémon
const BASE_FORM =
  /-(altered|normal|land|plant|red-striped|standard|incarnate|ordinary|aria|male|average|50|shield|baile|midday|solo|disguised|amped|full-belly|single-strike|family-of-three|zero|curly|two-segment|green-plumage|red-meteor|red|teal-mask|counterfeit|natural|50-power-construct)$/;

// The Pokémon whose name has two words (`Great Tusk`, `Tapu Koko`)
const TWO_WORDS =
  /^(tapu|iron|great-tusk|scream-tail|brute-bonnet|flutter-mane|slither-wing|sandy-shocks|roaring-moon|walking-wake|gouging-fire|raging-bolt)/;

const capitalize = (part: string) =>
  part.charAt(0).toUpperCase() + part.slice(1);

// The name of a Pokémon in the Smogon data, from its PokeAPI name:
// `pikachu` -> `Pikachu`, `charizard-mega-x` -> `Charizard-Mega-X`,
// `giratina-altered` -> `Giratina`, `iron-hands` -> `Iron Hands`
export const smogonName = (name: string) => {
  if (SMOGON_NAMES[name]) {
    return SMOGON_NAMES[name];
  }
  const base = name.replace(BASE_FORM, ``);
  if (SMOGON_NAMES[base]) {
    return SMOGON_NAMES[base];
  }
  return TWO_WORDS.test(base)
    ? base.split(`-`).map(capitalize).join(` `)
    : base.split(`-`).map(capitalize).join(`-`);
};
