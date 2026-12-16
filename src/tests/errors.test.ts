import { expect, test } from '@playwright/test';

test(`Should let the visitor retry a section that failed to load`, async ({
  page,
}) => {
  await page.route(`**/encounters`, (route) => route.abort());
  await page.goto(`/pokemon/pikachu#locations`);
  const retry = page.getByRole(`button`, { name: `Try again` });
  await expect(retry).toBeVisible();
  // The rest of the page is still displayed
  await expect(page.getByRole(`heading`, { name: `Base stats` })).toBeVisible();
  await page.unroute(`**/encounters`);
  await retry.click();
  await expect(page.locator(`#locations table`)).toBeVisible();
});

test(`Should explain that the competitive analyses are unavailable`, async ({
  page,
}) => {
  await page.route(`**/data/competitive/**`, (route) => route.abort());
  await page.goto(`/pokemon/pikachu#competitive`);
  await expect(
    page.getByText(`Could not load the competitive analyses`),
  ).toBeVisible();
  await expect(page.getByRole(`button`, { name: `Try again` })).toBeVisible();
});
