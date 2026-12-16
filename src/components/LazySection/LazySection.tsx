import { useEffect, useRef, useState, type ReactNode } from 'react';

import styles from './LazySection.module.scss';

type Props = {
  // The id of the section, so the links of the table of contents (#moves)
  // reach it before it is displayed
  id: string;
  children: ReactNode;
};

const KEEP_ALIGNED_MS = 3000;

// Keeps the section at the top of the screen while the sections above it
// load and change height, until the visitor scrolls by themselves
const keepAligned = (id: string) => {
  const align = () => document.getElementById(id)?.scrollIntoView();
  const observer = new ResizeObserver(align);
  const stop = () => {
    observer.disconnect();
    clearTimeout(timeout);
    for (const event of [`wheel`, `touchstart`, `keydown`]) {
      window.removeEventListener(event, stop);
    }
  };
  const timeout = setTimeout(stop, KEEP_ALIGNED_MS);
  for (const event of [`wheel`, `touchstart`, `keydown`]) {
    window.addEventListener(event, stop, { passive: true });
  }
  observer.observe(document.body);
  return stop;
};

// Renders its children once they get close to the screen: the sections at the
// bottom of a long page load their code and their data only if the visitor
// scrolls to them (or follows a link to them)
export function LazySection({ id, children }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element || visible) {
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
        }
      },
      { rootMargin: `600px 0px` },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [visible]);

  // A link to the section (/pokemon/pikachu#moves) displays it at once
  useEffect(() => {
    let stop: (() => void) | undefined;
    const show = () => {
      if (window.location.hash === `#${id}`) {
        setVisible(true);
        stop?.();
        stop = keepAligned(id);
      }
    };
    show();
    window.addEventListener(`hashchange`, show);
    return () => {
      window.removeEventListener(`hashchange`, show);
      stop?.();
    };
  }, [id]);

  return visible ? (
    children
  ) : (
    <div ref={ref} id={id} className={styles.placeholder} aria-hidden />
  );
}
