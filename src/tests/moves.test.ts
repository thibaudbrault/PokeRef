import { expect, test } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto(`/moves`);
});

test(`Should have the moves of the first page`, async ({ page }) => {
  await expect(page.getByRole(`link`, { name: `pound` })).toBeVisible();
});

test(`Should go to other tables`, async ({ page }) => {
  await page.getByRole(`tab`, { name: `Status` }).click();
  await expect(page.getByRole(`cell`, { name: `infatuation` })).toBeVisible();
  await page.getByRole(`tab`, { name: `Stats` }).click();
  await expect(page.getByRole(`cell`, { name: `evasion` })).toBeVisible();
  await page.getByRole(`tab`, { name: `Moves` }).click();
  await expect(page.getByRole(`link`, { name: `pound` })).toBeVisible();
});

test(`Should keep the page and the tab in the URL`, async ({ page }) => {
  await page.getByRole(`button`, { name: `Page 2`, exact: true }).click();
  await expect(page).toHaveURL(/page=2/);
  await expect(page.getByRole(`link`, { name: `ember` })).toBeVisible();
  await page.reload();
  await expect(page.getByRole(`link`, { name: `ember` })).toBeVisible();
  await page.goto(`/moves?tab=stats`);
  await expect(page.getByRole(`cell`, { name: `evasion` })).toBeVisible();
});
