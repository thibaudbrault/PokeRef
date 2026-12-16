import type { ReactNode } from 'react';

import { Link } from '@/components/Link';
import { FORM_ID_START } from '@/utils';

import type { Locale, MessageKey, useNames, useTranslation } from '@/i18n';
import type { IEvolutionChain, IPokemon, IPokemonSpecies } from '@/types';

export type InfoContext = {
  pokemon: IPokemon;
  species: IPokemonSpecies;
  evolution?: IEvolutionChain;
  male: number;
  female: number;
  t: ReturnType<typeof useTranslation>[`t`];
  names: ReturnType<typeof useNames>;
  locale: Locale;
};

type InfoRow = {
  title: MessageKey;
  value: (context: InfoContext) => ReactNode;
};

type InfoCategory = {
  category: MessageKey;
  rows: InfoRow[];
};

// The cells capitalize the English names (slugs): a sentence keeps its case
const sentence = (text: string) => <span className="sentence">{text}</span>;

const yesNo = ({ t }: InfoContext, value: boolean) =>
  sentence(value ? t(`common.yes`) : t(`common.no`));

export const InfoTable: InfoCategory[] = [
  {
    category: `info.breeding`,
    rows: [
      {
        title: `info.gender`,
        value: ({ pokemon, species, male, female, t }) =>
          pokemon.id < FORM_ID_START &&
          (species?.gender_rate !== -1 ? (
            <p>
              {sentence(t(`info.male`, { value: male }))}
              <br />
              {sentence(t(`info.female`, { value: female }))}
            </p>
          ) : (
            sentence(t(`info.genderless`))
          )),
      },
      {
        title: `info.eggGroups`,
        value: ({ species, names }) =>
          species?.egg_groups?.map((seg) => (
            <p key={seg.name}>{names(`egg-group`, seg.name)}</p>
          )),
      },
      {
        title: `info.eggCycles`,
        value: ({ species, t }) => (
          <>
            <p>
              {sentence(t(`info.cycles`, { count: species.hatch_counter }))}
            </p>
            <p>
              {sentence(
                t(`info.steps`, { count: species.hatch_counter * 256 }),
              )}
            </p>
          </>
        ),
      },
      {
        title: `info.babyTriggerItem`,
        value: ({ evolution, names, t }) =>
          evolution?.baby_trigger_item
            ? names(`item`, evolution.baby_trigger_item.name)
            : sentence(t(`common.none`)),
      },
      {
        title: `info.habitat`,
        value: ({ species, names, t }) =>
          species?.habitat
            ? names(`habitat`, species.habitat.name)
            : sentence(t(`info.undiscovered`)),
      },
    ],
  },
  {
    category: `info.training`,
    rows: [
      {
        title: `info.evYield`,
        value: ({ pokemon, names }) =>
          pokemon.stats
            .filter((ps) => ps.effort !== 0)
            .map((ps) => (
              <span key={ps.stat.name}>
                {ps.effort} {names(`stat`, ps.stat.name)}
              </span>
            )),
      },
      {
        title: `info.catchRate`,
        value: ({ species }) => species.capture_rate,
      },
      {
        title: `info.baseHappiness`,
        value: ({ species }) => species.base_happiness,
      },
      {
        title: `info.baseXp`,
        value: ({ pokemon }) => pokemon.base_experience,
      },
      {
        title: `info.growthRate`,
        value: ({ species, names }) =>
          names(`growth-rate`, species.growth_rate.name),
      },
      {
        title: `info.heldItems`,
        value: ({ pokemon, names, t }) =>
          pokemon?.held_items?.length > 0
            ? pokemon.held_items.map((ph) => (
                <Link
                  href={{
                    pathname: `/item/[name]`,
                    query: { name: ph.item.name },
                  }}
                  key={ph.item.name}
                >
                  {names(`item`, ph.item.name)}
                </Link>
              ))
            : sentence(t(`common.none`)),
      },
    ],
  },
  {
    category: `info.forms`,
    rows: [
      {
        title: `info.alternativeForms`,
        value: (context) => yesNo(context, context.species.forms_switchable),
      },
      {
        title: `info.varieties`,
        value: ({ species, names, t }) =>
          species.varieties.length > 1
            ? species.varieties.map(
                (sv) =>
                  !sv.is_default && (
                    <Link
                      href={{
                        pathname: `/pokemon/[name]`,
                        query: { name: sv.pokemon.name },
                      }}
                      key={sv.pokemon.name}
                    >
                      {names(`pokemon`, sv.pokemon.name)}
                    </Link>
                  ),
              )
            : sentence(t(`info.noOtherForms`)),
      },
      {
        title: `info.formDescription`,
        value: ({ species, locale, t }) => {
          const descriptions = species.form_descriptions ?? [];
          const description =
            descriptions.find((sf) => sf.language.name === locale) ??
            descriptions.find((sf) => sf.language.name === `en`);
          return sentence(description?.description ?? t(`info.noOtherForms`));
        },
      },
      {
        title: `info.genderDifferences`,
        value: (context) =>
          yesNo(context, context.species.has_gender_differences),
      },
    ],
  },
];
