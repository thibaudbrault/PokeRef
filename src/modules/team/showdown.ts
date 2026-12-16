// The Pokémon Showdown team format:
//
//   Garchomp @ Rocky Helmet
//   Ability: Rough Skin
//   - Earthquake
//   - Dragon Claw
//
// PokéRef exports the species and the moves of each member, and reads those
// two from any team written by Showdown (the other lines are ignored).
import { smogonName } from '@/utils/competitive';

import { MAX_MOVES, type TeamMember } from './members';

import type { MovesData } from '@/utils/moveData';

// The identifiers of Showdown: `Mr. Mime` -> `mrmime`, `U-turn` -> `uturn`
export const toID = (text: string) =>
  text.toLowerCase().replace(/[^a-z0-9]/g, ``);

export const exportShowdown = (
  members: readonly TeamMember[],
  moves: MovesData,
) =>
  members
    .map((member) =>
      [
        smogonName(member.name),
        ...member.moves.map(
          (move) => `- ${(moves[move]?.[0] ?? move).replace(/’/g, `'`)}`,
        ),
      ].join(`\n`),
    )
    .join(`\n\n`);

// The species of the first line of a set: `Nickname (Species) (M) @ Item`
const speciesOf = (line: string) => {
  const name = line
    .replace(/@.*$/, ``)
    .replace(/\((M|F)\)\s*$/, ``)
    .trim();
  return /\(([^()]+)\)$/.exec(name)?.[1] ?? name;
};

// From the Showdown names to the PokeAPI ones. The first Pokémon of a name
// wins: the default form comes before the other ones (`giratina-altered`
// before `giratina-origin`).
export const showdownIndex = (pokemon: readonly string[], moves: MovesData) => {
  const pokemonIds = new Map<string, string>();
  for (const name of pokemon) {
    for (const id of [toID(smogonName(name)), toID(name)]) {
      if (!pokemonIds.has(id)) {
        pokemonIds.set(id, name);
      }
    }
  }
  const moveIds = new Map<string, string>();
  for (const [slug, [name]] of Object.entries(moves)) {
    moveIds.set(toID(slug), slug);
    moveIds.set(toID(name), slug);
  }
  return { pokemon: pokemonIds, moves: moveIds };
};

export type ShowdownIndex = ReturnType<typeof showdownIndex>;

// The members of a Showdown team, and the lines that could not be read
export const importShowdown = (text: string, index: ShowdownIndex) => {
  const members: TeamMember[] = [];
  const unknown: string[] = [];
  const blocks = text
    .replace(/\r/g, ``)
    .split(/\n\s*\n/)
    .map((block) =>
      block
        .split(`\n`)
        .map((line) => line.trim())
        .filter(Boolean),
    )
    // Showdown headers of the team builder: `=== [gen9ou] My team ===`
    .map((lines) => lines.filter((line) => !/^===.*===$/.test(line)))
    .filter((lines) => lines.length > 0);

  for (const [first, ...rest] of blocks) {
    const species = speciesOf(first);
    const name = index.pokemon.get(toID(species));
    if (!name) {
      unknown.push(species);
      continue;
    }
    const moves: string[] = [];
    for (const line of rest) {
      if (!line.startsWith(`-`)) {
        continue;
      }
      // `Hidden Power [Fire]`: the type is not kept
      const move = line
        .slice(1)
        .replace(/\[.*\]/, ``)
        .trim();
      const slug = index.moves.get(toID(move));
      if (!slug) {
        unknown.push(move);
      } else if (!moves.includes(slug) && moves.length < MAX_MOVES) {
        moves.push(slug);
      }
    }
    if (!members.some((member) => member.name === name)) {
      members.push({ name, moves });
    }
  }
  return { members, unknown };
};
