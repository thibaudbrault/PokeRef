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
