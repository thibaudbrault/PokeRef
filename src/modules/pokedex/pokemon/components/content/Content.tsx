import { useState } from 'react';

import { MdAdd, MdRemove } from '@meronex/icons/ios';

import { useTranslation } from '@/i18n';

import styles from './Content.module.scss';

type Props = {
  hasForm: boolean;
};

export function Content({ hasForm }: Props) {
  const { t } = useTranslation();
  const [contentsOpen, setContentsOpen] = useState<boolean>(false);

  return (
    <section className={styles.section}>
      <div>
        <p>{t(`pokemon.toc`)}</p>
        <button
          onClick={() => setContentsOpen(!contentsOpen)}
          aria-expanded={contentsOpen}
          aria-label={t(`pokemon.toc`)}
        >
          {contentsOpen ? <MdRemove /> : <MdAdd />}
        </button>
      </div>
      {contentsOpen && (
        <ol>
          <li>
            <a href="#generations">{t(`pokemon.generations`)}</a>
          </li>
          <li>
            <a href="#presentation">{t(`pokemon.presentation`)}</a>
          </li>
          <li>
            <a href="#evolution">{t(`pokemon.evolution`)}</a>
          </li>
          <li>
            <a href="#information">{t(`pokemon.information`)}</a>
          </li>
          <li>
            <a href="#stats">{t(`pokemon.stats`)}</a>
          </li>
          <li>
            <a href="#types">{t(`pokemon.types`)}</a>
          </li>
          <li>
            <a href="#moves">{t(`pokemon.moves`)}</a>
          </li>
          <li>
            <a href="#locations">{t(`pokemon.locations`)}</a>
          </li>
          {hasForm && (
            <li>
              <a href="#forms">{t(`pokemon.forms`)}</a>
            </li>
          )}
          <li>
            <a href="#competitive">{t(`pokemon.competitive`)}</a>
          </li>
          <li>
            <a href="#sprites">{t(`pokemon.sprites`)}</a>
          </li>
          <li>
            <a href="#cards">{t(`pokemon.cards`)}</a>
          </li>
        </ol>
      )}
    </section>
  );
}
