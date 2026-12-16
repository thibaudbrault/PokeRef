// A member of the team is saved as `garchomp.earthquake.dragon-claw`: the
// Pokémon then its moves, so the team still fits in a short URL.
export const MAX_MOVES = 4;

export interface TeamMember {
  name: string;
  moves: string[];
}

const SLUG = `[a-z0-9-]{1,100}`;
const ENTRY = new RegExp(`^${SLUG}(\\.${SLUG}){0,${MAX_MOVES}}$`);

export const isTeamEntry = (value: unknown): value is string =>
  typeof value === `string` && ENTRY.test(value);

export const parseMember = (entry: string): TeamMember => {
  const [name, ...moves] = entry.split(`.`);
  return { name, moves: [...new Set(moves)].slice(0, MAX_MOVES) };
};

export const formatMember = ({ name, moves }: TeamMember) =>
  [name, ...moves.slice(0, MAX_MOVES)].join(`.`);
