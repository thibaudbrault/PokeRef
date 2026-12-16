import { useState } from 'react';

import Image from 'next/image';
import Modal from 'react-modal';

import { SmallLoader } from '@/components';
import { useTranslation } from '@/i18n';

import { useFetchCards } from '../../hooks';
import styles from './Cards.module.scss';

import type { ICard } from '@/types';

type Props = {
  name: string;
};

// Loads the trading cards of the Pokémon when the section is shown. The
// section is left out if the card service does not answer.
export function Cards({ name }: Props) {
  const { data, isPending, isError } = useFetchCards(name);
  if (isPending) {
    return <SmallLoader />;
  }
  if (isError || data.length === 0) {
    return null;
  }
  return <CardList cards={data} />;
}

function CardList({ cards }: { cards: ICard[] }) {
  const { t } = useTranslation();
  const [modalIsOpen, setModalIsOpen] = useState<boolean>(false);
  const [modalData, setModalData] = useState<string | null>(null);

  const openModal = () => {
    setModalIsOpen(true);
  };

  const closeModal = () => {
    setModalIsOpen(false);
  };

  return (
    <section className="section" id="cards">
      <h3 className="h3">{t(`pokemon.cards`)}</h3>
      <ul className={styles.list}>
        {cards.map((c) => (
          <li key={c.id}>
            <button
              onClick={() => {
                openModal();
                setModalData(c.images.large);
              }}
            >
              <Image src={c.images.small} alt={``} width={220} height={308} />
            </button>
            <p>
              {t(`pokemon.cardSet`)}
              {` `}
              <span className="bold">{c.set.name.replaceAll(`—`, ` `)}</span>
            </p>
          </li>
        ))}
        {modalData && (
          <Modal
            className={styles.modal}
            overlayClassName={styles.overlay}
            isOpen={modalIsOpen}
            onRequestClose={closeModal}
            preventScroll={true}
            closeTimeoutMS={500}
          >
            <Image
              src={modalData}
              alt={``}
              width={0}
              height={0}
              sizes="100vw"
            />
          </Modal>
        )}
      </ul>
    </section>
  );
}
