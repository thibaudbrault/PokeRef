// The 25 natures (from the PokeAPI data): the stat each one raises by 10 %
// and the stat it lowers by 10 % (the same for the 5 neutral natures), and
// the flavors of berries the Pokémon likes and dislikes.

export const STAT_NAMES = [
  `attack`,
  `defense`,
  `special-attack`,
  `special-defense`,
  `speed`,
] as const;

export type NatureStat = (typeof STAT_NAMES)[number];

export const FLAVORS = [`spicy`, `dry`, `sweet`, `bitter`, `sour`] as const;

export type Flavor = (typeof FLAVORS)[number];

export type Nature = {
  name: string;
  increased: NatureStat;
  decreased: NatureStat;
  likes: Flavor;
  dislikes: Flavor;
};

export const natures: Nature[] = [
  {
    name: `adamant`,
    increased: `attack`,
    decreased: `special-attack`,
    likes: `spicy`,
    dislikes: `dry`,
  },
  {
    name: `bashful`,
    increased: `special-attack`,
    decreased: `special-attack`,
    likes: `dry`,
    dislikes: `dry`,
  },
  {
    name: `bold`,
    increased: `defense`,
    decreased: `attack`,
    likes: `sour`,
    dislikes: `spicy`,
  },
  {
    name: `brave`,
    increased: `attack`,
    decreased: `speed`,
    likes: `spicy`,
    dislikes: `sweet`,
  },
  {
    name: `calm`,
    increased: `special-defense`,
    decreased: `attack`,
    likes: `bitter`,
    dislikes: `spicy`,
  },
  {
    name: `careful`,
    increased: `special-defense`,
    decreased: `special-attack`,
    likes: `bitter`,
    dislikes: `dry`,
  },
  {
    name: `docile`,
    increased: `defense`,
    decreased: `defense`,
    likes: `sour`,
    dislikes: `sour`,
  },
  {
    name: `gentle`,
    increased: `special-defense`,
    decreased: `defense`,
    likes: `bitter`,
    dislikes: `sour`,
  },
  {
    name: `hardy`,
    increased: `attack`,
    decreased: `attack`,
    likes: `spicy`,
    dislikes: `spicy`,
  },
  {
    name: `hasty`,
    increased: `speed`,
    decreased: `defense`,
    likes: `sweet`,
    dislikes: `sour`,
  },
  {
    name: `impish`,
    increased: `defense`,
    decreased: `special-attack`,
    likes: `sour`,
    dislikes: `dry`,
  },
  {
    name: `jolly`,
    increased: `speed`,
    decreased: `special-attack`,
    likes: `sweet`,
    dislikes: `dry`,
  },
  {
    name: `lax`,
    increased: `defense`,
    decreased: `special-defense`,
    likes: `sour`,
    dislikes: `bitter`,
  },
  {
    name: `lonely`,
    increased: `attack`,
    decreased: `defense`,
    likes: `spicy`,
    dislikes: `sour`,
  },
  {
    name: `mild`,
    increased: `special-attack`,
    decreased: `defense`,
    likes: `dry`,
    dislikes: `sour`,
  },
  {
    name: `modest`,
    increased: `special-attack`,
    decreased: `attack`,
    likes: `dry`,
    dislikes: `spicy`,
  },
  {
    name: `naive`,
    increased: `speed`,
    decreased: `special-defense`,
    likes: `sweet`,
    dislikes: `bitter`,
  },
  {
    name: `naughty`,
    increased: `attack`,
    decreased: `special-defense`,
    likes: `spicy`,
    dislikes: `bitter`,
  },
  {
    name: `quiet`,
    increased: `special-attack`,
    decreased: `speed`,
    likes: `dry`,
    dislikes: `sweet`,
  },
  {
    name: `quirky`,
    increased: `special-defense`,
    decreased: `special-defense`,
    likes: `bitter`,
    dislikes: `bitter`,
  },
  {
    name: `rash`,
    increased: `special-attack`,
    decreased: `special-defense`,
    likes: `dry`,
    dislikes: `bitter`,
  },
  {
    name: `relaxed`,
    increased: `defense`,
    decreased: `speed`,
    likes: `sour`,
    dislikes: `sweet`,
  },
  {
    name: `sassy`,
    increased: `special-defense`,
    decreased: `speed`,
    likes: `bitter`,
    dislikes: `sweet`,
  },
  {
    name: `serious`,
    increased: `speed`,
    decreased: `speed`,
    likes: `sweet`,
    dislikes: `sweet`,
  },
  {
    name: `timid`,
    increased: `speed`,
    decreased: `attack`,
    likes: `sweet`,
    dislikes: `spicy`,
  },
];

export const isNeutral = (nature: Nature) =>
  nature.increased === nature.decreased;

// The multiplier of a nature on a stat: 1.1, 0.9 or 1
export const natureMultiplier = (natureName: string, stat: string) => {
  const nature = natures.find((n) => n.name === natureName);
  if (!nature || isNeutral(nature)) {
    return 1;
  }
  if (nature.increased === stat) {
    return 1.1;
  }
  return nature.decreased === stat ? 0.9 : 1;
};
