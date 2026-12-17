import { RiStarFill, RiStarLine } from '@meronex/icons/ri';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/router';

import { pokemonQuery } from '@/hooks/usePokemonByNames';
import { useFavorites } from '@/hooks/useStoredList';
import { useTranslation } from '@/i18n';

import styles from './FavoriteButton.module.scss';

type Props = {
  name: string;
  // The name displayed to the visitor
  label: string;
  size?: `small` | `large`;
};

// A star to add a Pokémon to the favorites, or remove it
export function FavoriteButton({ name, label, size = `large` }: Props) {
  const { t } = useTranslation();
  const { isFavorite, toggleFavorite } = useFavorites();
  const favorite = isFavorite(name);
  const queryClient = useQueryClient();
  const router = useRouter();

  const toggle = () => {
    toggleFavorite(name);
    if (!favorite) {
      // Loaded now, so the service worker keeps them: the list of the
      // favorites and the page of the Pokémon then open offline
      void queryClient.prefetchQuery(pokemonQuery(name)).catch(() => {});
      void router.prefetch(`/pokemon/${name}`).catch(() => {});
    }
  };

  return (
    <button
      type="button"
      className={`${styles.favorite} ${styles[size]}`}
      aria-pressed={favorite}
      aria-label={t(`favorites.toggle`, { name: label })}
      title={t(favorite ? `favorites.remove` : `favorites.add`)}
      onClick={toggle}
      data-testid="favoriteBtn"
    >
      {favorite ? <RiStarFill aria-hidden /> : <RiStarLine aria-hidden />}
    </button>
  );
}
