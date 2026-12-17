import * as Label from '@radix-ui/react-label';
import * as NavigationMenu from '@radix-ui/react-navigation-menu';
import Select from 'react-select';

import { useMediaQuery } from '@/hooks';
import { useGameLabel, useTranslation } from '@/i18n';
import { generations, getGame, type IGame } from '@/utils';

import styles from './Nav.module.scss';

type Props = {
  game: string;
  setGame: (game: string) => void;
};

const groups = generations.map((gen) => ({
  label: gen.label,
  options: gen.games,
}));

// The games of every generation
export function GenNav({ game, setGame }: Props) {
  const { t } = useTranslation();
  const gameLabel = useGameLabel();
  const isBreakpoint = useMediaQuery(890);
  const selected = getGame(game) ?? null;

  return isBreakpoint ? (
    <section className={styles.genNav}>
      <div className={styles.dropdown}>
        <Label.Root htmlFor="generation-input">{t(`common.game`)}</Label.Root>
        <Select<IGame, false>
          name="generation"
          id="generation"
          inputId="generation-input"
          value={selected}
          className="dropdown"
          classNamePrefix="select"
          options={groups}
          getOptionValue={(option) => option.name}
          getOptionLabel={gameLabel}
          placeholder={t(`common.select`)}
          onChange={(option) => option && setGame(option.name)}
        />
      </div>
    </section>
  ) : (
    <NavigationMenu.Root className="NavigationMenuRoot">
      <NavigationMenu.List className="NavigationMenuList">
        {generations.map((gen) => (
          <NavigationMenu.Item key={gen.value}>
            <NavigationMenu.Trigger className="NavigationMenuTrigger">
              {gen.label}
            </NavigationMenu.Trigger>
            <NavigationMenu.Content className="NavigationMenuContent">
              {gen.games.map((g) => (
                <button
                  key={g.name}
                  aria-pressed={g.name === game}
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
