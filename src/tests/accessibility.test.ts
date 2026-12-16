import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const pages = [
  `/`,
  `/pokemon/pikachu`,
  `/move/thunderbolt`,
  `/ability/static`,
  `/type-calculator?types=fire`,
  `/fr`,
  `/natures`,
  `/items?tab=berries`,
  `/compare?pokemon=pikachu,raichu`,
  `/team?pokemon=charizard,blastoise,venusaur`,
];

for (const colorScheme of [`light`, `dark`] as const) {
  test.describe(`${colorScheme} theme`, () => {
    test.use({ colorScheme });

    for (const url of pages) {
      test(`Should have no accessibility violations on ${url}`, async ({
        page,
      }) => {
        await page.goto(url, { waitUntil: `networkidle` });
        // Load the sections displayed on demand
        await page.mouse.wheel(0, 30000);
        await page.waitForLoadState(`networkidle`);
        const { violations } = await new AxeBuilder({ page })
          .withTags([`wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`])
          .analyze();
        expect(violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
      });
    }
  });
}

test(`Should apply the saved theme before the page is displayed`, async ({
  page,
}) => {
  await page.addInitScript(() => localStorage.setItem(`globalTheme`, `light`));
  await page.emulateMedia({ colorScheme: `dark` });
  await page.goto(`/`, { waitUntil: `commit` });
  await page.waitForSelector(`html`);
  await expect(page.locator(`html`)).toHaveClass(/light-theme/);
});
