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
