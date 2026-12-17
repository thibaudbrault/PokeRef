// The type chart (Generation VI onwards): how effective each attacking type is
// against each defending type. Only the multipliers other than 1 are listed.

export const TYPES = [
  `normal`,
  `fire`,
  `water`,
  `electric`,
  `grass`,
  `ice`,
  `fighting`,
  `poison`,
  `ground`,
  `flying`,
  `psychic`,
  `bug`,
  `rock`,
  `ghost`,
  `dragon`,
  `dark`,
  `steel`,
  `fairy`,
] as const;

export type TypeName = (typeof TYPES)[number];

type Relations = {
  double?: TypeName[];
  half?: TypeName[];
  none?: TypeName[];
};

const chart: Record<TypeName, Relations> = {
  normal: { half: [`rock`, `steel`], none: [`ghost`] },
  fire: {
    double: [`grass`, `ice`, `bug`, `steel`],
    half: [`fire`, `water`, `rock`, `dragon`],
  },
  water: {
    double: [`fire`, `ground`, `rock`],
    half: [`water`, `grass`, `dragon`],
  },
  electric: {
    double: [`water`, `flying`],
    half: [`electric`, `grass`, `dragon`],
    none: [`ground`],
  },
  grass: {
    double: [`water`, `ground`, `rock`],
    half: [`fire`, `grass`, `poison`, `flying`, `bug`, `dragon`, `steel`],
  },
  ice: {
    double: [`grass`, `ground`, `flying`, `dragon`],
    half: [`fire`, `water`, `ice`, `steel`],
  },
  fighting: {
    double: [`normal`, `ice`, `rock`, `dark`, `steel`],
    half: [`poison`, `flying`, `psychic`, `bug`, `fairy`],
    none: [`ghost`],
  },
  poison: {
    double: [`grass`, `fairy`],
    half: [`poison`, `ground`, `rock`, `ghost`],
    none: [`steel`],
  },
  ground: {
    double: [`fire`, `electric`, `poison`, `rock`, `steel`],
    half: [`grass`, `bug`],
    none: [`flying`],
  },
  flying: {
    double: [`grass`, `fighting`, `bug`],
    half: [`electric`, `rock`, `steel`],
  },
  psychic: {
    double: [`fighting`, `poison`],
    half: [`psychic`, `steel`],
    none: [`dark`],
  },
  bug: {
    double: [`grass`, `psychic`, `dark`],
    half: [`fire`, `fighting`, `poison`, `flying`, `ghost`, `steel`, `fairy`],
  },
  rock: {
    double: [`fire`, `ice`, `flying`, `bug`],
    half: [`fighting`, `ground`, `steel`],
  },
  ghost: { double: [`psychic`, `ghost`], half: [`dark`], none: [`normal`] },
  dragon: { double: [`dragon`], half: [`steel`], none: [`fairy`] },
  dark: { double: [`psychic`, `ghost`], half: [`fighting`, `dark`, `fairy`] },
  steel: {
    double: [`ice`, `rock`, `fairy`],
    half: [`fire`, `water`, `electric`, `steel`],
  },
  fairy: {
    double: [`fighting`, `dragon`, `dark`],
    half: [`fire`, `poison`, `steel`],
  },
};

export const isTypeName = (value: string): value is TypeName =>
  (TYPES as readonly string[]).includes(value);

// The multiplier of an attacking type against one defending type
export const typeEffectiveness = (
  attack: TypeName,
  defense: TypeName,
): number => {
  const relations = chart[attack];
  if (relations.none?.includes(defense)) {
    return 0;
  }
  if (relations.double?.includes(defense)) {
    return 2;
  }
  if (relations.half?.includes(defense)) {
    return 0.5;
  }
  return 1;
};

// The multiplier of an attacking type against a Pokémon of one or two types
export const damageMultiplier = (
  attack: TypeName,
  defense: readonly TypeName[],
) => defense.reduce((acc, type) => acc * typeEffectiveness(attack, type), 1);

// How much damage every attacking type deals to a Pokémon of these types
export const defensiveProfile = (defense: readonly TypeName[]) =>
  TYPES.map((attack) => ({
    type: attack,
    multiplier: damageMultiplier(attack, defense),
  }));

// The best multiplier these attacking types (e.g. the moves of a Pokémon)
// reach against every defending type
export const offensiveCoverage = (attacks: readonly TypeName[]) =>
  TYPES.map((defense) => ({
    type: defense,
    multiplier: Math.max(
      ...attacks.map((attack) => typeEffectiveness(attack, defense)),
    ),
  }));
