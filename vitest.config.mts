import { fileURLToPath } from 'node:url';

import { defineConfig } from 'vitest/config';

// Unit tests of the logic that runs without a browser (type chart, natures,
// server helpers...). They sit next to the code they test, as *.test.ts; the
// end-to-end tests of src/tests run with Playwright.
export default defineConfig({
  resolve: {
    alias: { '@': fileURLToPath(new URL(`./src`, import.meta.url)) },
  },
  test: {
    include: [`src/**/*.test.ts`],
    exclude: [`src/tests/**`, `node_modules/**`],
    environment: `node`,
  },
});
