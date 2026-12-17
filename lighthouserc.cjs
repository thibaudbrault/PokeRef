// Lighthouse CI: audits the production build (`pnpm build` first) on a few
// representative pages. Run with `pnpm lighthouse`.
// The reports are written to .lighthouseci/ (one HTML file per page).
const PORT = 3005;

module.exports = {
  ci: {
    collect: {
      startServerCommand: `pnpm start -p ${PORT}`,
      startServerReadyPattern: `Ready`,
      url: [
        `/`,
        `/pokemon/pikachu`,
        `/move/thunderbolt`,
        `/moves`,
        `/type-calculator?types=fire`,
        `/natures`,
        `/fr/pokemon/pikachu`,
      ].map((path) => `http://localhost:${PORT}${path}`),
      // The median of 3 runs evens out the noise of the CI machines
      numberOfRuns: 3,
      settings: {
        // Mobile is the default: the stricter profile
        chromeFlags: `--headless=new --no-sandbox`,
      },
    },
    assert: {
      assertions: {
        'categories:performance': [`warn`, { minScore: 0.8 }],
        'categories:accessibility': [`error`, { minScore: 0.95 }],
        'categories:best-practices': [`error`, { minScore: 0.9 }],
        'categories:seo': [`error`, { minScore: 0.9 }],
        // The Core Web Vitals
        'largest-contentful-paint': [`warn`, { maxNumericValue: 4000 }],
        'cumulative-layout-shift': [`error`, { maxNumericValue: 0.1 }],
        'total-blocking-time': [`warn`, { maxNumericValue: 600 }],
      },
    },
    upload: {
      target: `filesystem`,
      outputDir: `.lighthouseci`,
    },
  },
};
