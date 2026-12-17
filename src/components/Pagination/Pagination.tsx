import { useTranslation } from '@/i18n';

type Props = {
  pageCount: number;
  // 0-based
  pageIndex: number;
  onPageChange: (pageIndex: number) => void;
};

const AROUND = 2;
const EDGES = 2;

// The pages to show: the first and last ones, the ones around the current
// page, and an ellipsis (null) for each gap
export const pagesToShow = (pageCount: number, pageIndex: number) => {
  const pages: (number | null)[] = [];
  for (let i = 0; i < pageCount; i++) {
    const shown =
      i < EDGES || i >= pageCount - EDGES || Math.abs(i - pageIndex) <= AROUND;
    if (shown) {
      pages.push(i);
    } else if (pages.at(-1) !== null) {
      pages.push(null);
    }
  }
  return pages;
};

export function Pagination({ pageCount, pageIndex, onPageChange }: Props) {
  const { t } = useTranslation();
  if (pageCount <= 1) {
    return null;
  }
  const isFirst = pageIndex <= 0;
  const isLast = pageIndex >= pageCount - 1;

  return (
    <nav aria-label={t(`pagination.label`)}>
      <ul className="pagination">
        <li className={isFirst ? `previous disabled` : `previous`}>
          <button
            type="button"
            disabled={isFirst}
            onClick={() => onPageChange(pageIndex - 1)}
            aria-label={t(`pagination.previous`)}
          >
            &lt;
          </button>
        </li>
        {pagesToShow(pageCount, pageIndex).map((page, i) =>
          page === null ? (
            // eslint-disable-next-line @eslint-react/no-array-index-key -- an ellipsis has no other identity
            <li key={`break-${i}`} className="break" aria-hidden>
              …
            </li>
          ) : (
            <li key={page} className={page === pageIndex ? `selected` : ``}>
              <button
                type="button"
                onClick={() => onPageChange(page)}
                aria-label={t(`pagination.page`, { page: page + 1 })}
                aria-current={page === pageIndex ? `page` : undefined}
              >
                {page + 1}
              </button>
            </li>
          ),
        )}
        <li className={isLast ? `next disabled` : `next`}>
          <button
            type="button"
            disabled={isLast}
            onClick={() => onPageChange(pageIndex + 1)}
            aria-label={t(`pagination.next`)}
          >
            &gt;
          </button>
        </li>
      </ul>
    </nav>
  );
}
