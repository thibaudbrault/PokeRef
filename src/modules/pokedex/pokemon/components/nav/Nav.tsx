import * as NavigationMenu from '@radix-ui/react-navigation-menu';
import Select from 'react-select';

import { useMediaQuery } from '@/hooks';
import { useGameLabel, useTranslation } from '@/i18n';
import { generations, type IGame } from '@/utils';

import styles from '../../Pokemon.module.scss';

type Props = {
  // The games where the Pokémon can be found
  games: IGame[];
  game?: IGame;
  setGame: (game: string) => void;
};

// The games of each generation where the Pokémon can be found
const groupByGeneration = (games: IGame[]) =>
  generations
    .map((gen) => ({
      label: gen.label,
      options: gen.games.filter((g) => games.includes(g)),
    }))
    .filter((gen) => gen.options.length > 0);

export function Nav({ games, game, setGame }: Props) {
  const { t } = useTranslation();
  const gameLabel = useGameLabel();
  const isBreakpoint = useMediaQuery(890);
  const groups = groupByGeneration(games);

  return isBreakpoint ? (
    <section className={styles.section}>
      <Select<IGame, false>
        name="generation"
        id="generation"
        aria-label={t(`common.game`)}
        value={game ?? null}
        className="dropdown"
        classNamePrefix="select"
        options={groups}
        getOptionValue={(option) => option.name}
        getOptionLabel={gameLabel}
        placeholder={t(`common.select`)}
        onChange={(option) => option && setGame(option.name)}
      />
    </section>
  ) : (
    <NavigationMenu.Root className="NavigationMenuRoot" id="generations">
      <NavigationMenu.List className="NavigationMenuList">
        {groups.map((gen) => (
          <NavigationMenu.Item key={gen.label}>
            <NavigationMenu.Trigger className="NavigationMenuTrigger">
              {gen.label}
            </NavigationMenu.Trigger>
            <NavigationMenu.Content className="NavigationMenuContent">
              {gen.options.map((g) => (
                <button
                  key={g.name}
                  aria-pressed={g === game}
                  onClick={() => setGame(g.name)}
                >
                  {gameLabel(g)}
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
