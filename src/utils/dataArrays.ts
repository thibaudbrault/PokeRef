import { generations } from './games';

export const learnMethod: Record<string, string> = {
  1: `level-up`,
  2: `machine`,
  3: `egg`,
  4: `tutor`,
};

export interface IOptions {
  value: string;
  label: string;
}

export interface IOptionsFixed extends IOptions {
  isFixed?: boolean;
}

// Alternative forms, matched by the suffix of their name (e.g. `raichu-alola`)
export const formOptions: IOptions[] = [
  { label: `Alola`, value: `alola` },
  { label: `Galar`, value: `galar` },
  { label: `Hisui`, value: `hisui` },
  { label: `Paldea`, value: `paldea` },
  { label: `Mega`, value: `mega` },
  { label: `Gmax`, value: `gmax` },
];

export const generationOptions: IOptions[] = generations.map((gen) => ({
  value: gen.value,
  label: gen.label.replace(`Gen`, `Generation`),
}));

export const typeOptions: IOptionsFixed[] = [
  { value: `bug`, label: `Bug` },
  { value: `dark`, label: `Dark` },
  { value: `dragon`, label: `Dragon` },
  { value: `electric`, label: `Electric` },
  { value: `fairy`, label: `Fairy` },
  { value: `fighting`, label: `Fighting` },
  { value: `fire`, label: `Fire` },
  { value: `flying`, label: `Flying` },
  { value: `ghost`, label: `Ghost` },
  { value: `grass`, label: `Grass` },
  { value: `ground`, label: `Ground` },
  { value: `ice`, label: `Ice` },
  { value: `normal`, label: `Normal` },
  { value: `poison`, label: `Poison` },
  { value: `psychic`, label: `Psychic` },
  { value: `rock`, label: `Rock` },
  { value: `steel`, label: `Steel` },
  { value: `water`, label: `Water` },
];

type Natures = {
  name: string;
  positive: string;
  negative: string;
};

export const pokemonNatures: Natures[] = [
  { name: `Adamant`, positive: `Attack`, negative: `Sp-Atk` },
  { name: `Bashful`, positive: `None`, negative: `None` },
  { name: `Bold`, positive: `Defense`, negative: `Attack` },
  { name: `Brave`, positive: `Attack`, negative: `Speed` },
  { name: `Calm`, positive: `Sp-Def`, negative: `Attack` },
  { name: `Careful`, positive: `Sp-Def`, negative: `Sp-Atk` },
  { name: `Docile`, positive: `None`, negative: `None` },
  { name: `Gentle`, positive: `Sp-Def`, negative: `Defense` },
  { name: `Hardy`, positive: `None`, negative: `None` },
  { name: `Hasty`, positive: `Speed`, negative: `Defense` },
  { name: `Impish`, positive: `Defense`, negative: `Sp-Atk` },
  { name: `Jolly`, positive: `Speed`, negative: `Sp-Atk` },
  { name: `Lax`, positive: `Defense`, negative: `Sp-Def` },
  { name: `Lonely`, positive: `Attack`, negative: `Defense` },
  { name: `Mild`, positive: `Sp-Atk`, negative: `Defense` },
  { name: `Modest`, positive: `Sp-Atk`, negative: `Attack` },
  { name: `Naive`, positive: `Speed`, negative: `Sp-Def` },
  { name: `Naughty`, positive: `Attack`, negative: `Sp-Def` },
  { name: `Quiet`, positive: `Sp-Atk`, negative: `Speed` },
  { name: `Quirky`, positive: `None`, negative: `none` },
  { name: `Rash`, positive: `Sp-Atk`, negative: `Sp-Def` },
  { name: `Relaxed`, positive: `Defense`, negative: `Speed` },
  { name: `Sassy`, positive: `Sp-Def`, negative: `Speed` },
  { name: `Serious`, positive: `None`, negative: `None` },
  { name: `Timid`, positive: `Speed`, negative: `Attack` },
];
