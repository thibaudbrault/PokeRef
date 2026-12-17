import type { Dispatch, SetStateAction } from 'react';

import * as NavigationMenu from '@radix-ui/react-navigation-menu';

import { useGameLabel } from '@/i18n';
import { generations, type IGame } from '@/utils';

import type { IMove } from '@/types';

type Props = {
  move: IMove;
  version: string;
  setVersion: Dispatch<SetStateAction<string>>;
};

// The version groups of a generation: `red-blue` holds Red and Blue
const versionGroups = (games: IGame[]) => {
  const groups = new Map<string, IGame[]>();
  for (const game of games) {
    groups.set(game.versionGroup, [
      ...(groups.get(game.versionGroup) ?? []),
      game,
    ]);
  }
  return [...groups.values()];
};

// The games from the generation of the move onward
export function Nav({ move, version, setVersion }: Props) {
  const gameLabel = useGameLabel();
  const first = generations.findIndex((g) => g.name === move.generation.name);

  return (
    <NavigationMenu.Root className="NavigationMenuRoot">
      <NavigationMenu.List className="NavigationMenuList">
        {generations.slice(Math.max(first, 0)).map((gen) => (
          <NavigationMenu.Item key={gen.value}>
            <NavigationMenu.Trigger className="NavigationMenuTrigger">
              {gen.label}
            </NavigationMenu.Trigger>
            <NavigationMenu.Content className="NavigationMenuContent">
              {versionGroups(gen.games).map((games) => (
                <button
                  key={games[0].versionGroup}
                  aria-pressed={games[0].versionGroup === version}
                  onClick={() => setVersion(games[0].versionGroup)}
                >
                  {games.map(gameLabel).join(` / `)}
                </button>
              ))}
            </NavigationMenu.Content>
          </NavigationMenu.Item>
        ))}
      </NavigationMenu.List>
      <div className="ViewportPosition">
        <NavigationMenu.Viewport className="NavigationMenuViewport" />
      </div>
    </NavigationMenu.Root>
  );
}
