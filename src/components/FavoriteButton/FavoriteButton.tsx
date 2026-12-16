import { RiStarFill, RiStarLine } from '@meronex/icons/ri';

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

  return (
    <button
      type="button"
      className={`${styles.favorite} ${styles[size]}`}
      aria-pressed={favorite}
      aria-label={t(`favorites.toggle`, { name: label })}
      title={t(favorite ? `favorites.remove` : `favorites.add`)}
      onClick={() => toggleFavorite(name)}
      data-testid="favoriteBtn"
    >
      {favorite ? <RiStarFill aria-hidden /> : <RiStarLine aria-hidden />}
    </button>
  );
}
