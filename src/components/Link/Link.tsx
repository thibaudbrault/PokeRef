import type { ComponentProps } from 'react';

import NextLink from 'next/link';

// The detail pages are rendered on demand on the server (ISR). Next.js
// prefetches the data of every link in the viewport, which would render
// hundreds of pages for a single list (e.g. every Pokémon learning a move):
// only prefetch when the link is hovered.
export function Link(props: ComponentProps<typeof NextLink>) {
  return <NextLink prefetch={false} {...props} />;
}
