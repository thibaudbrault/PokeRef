import { describe, expect, it } from 'vitest';

import { pagesToShow } from './Pagination';

describe(`pagesToShow`, () => {
  it(`shows every page when there are few`, () => {
    expect(pagesToShow(5, 0)).toEqual([0, 1, 2, 3, 4]);
  });

  it(`shows the edges and the pages around the current one`, () => {
    expect(pagesToShow(21, 0)).toEqual([0, 1, 2, null, 19, 20]);
    expect(pagesToShow(21, 10)).toEqual([
      0,
      1,
      null,
      8,
      9,
      10,
      11,
      12,
      null,
      19,
      20,
    ]);
  });

  it(`never shows two ellipses in a row`, () => {
    for (let page = 0; page < 30; page++) {
      const pages = pagesToShow(30, page);
      pages.forEach((p, i) => {
        if (p === null) {
          expect(pages[i + 1]).not.toBeNull();
        }
      });
      expect(pages).toContain(page);
    }
  });
});
