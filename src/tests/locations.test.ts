import { expect, test } from '@playwright/test';

test(`Should keep the selected region in the URL`, async ({ page }) => {
  await page.goto(`/locations`);
  await page.getByRole(`tab`, { name: `johto` }).click();
  await expect(page).toHaveURL(/region=johto/);
  await page.reload();
  await expect(
    page.getByRole(`link`, { name: /goldenrod city/i }),
  ).toBeVisible();
});

test(`Should show the main game of the region of a location`, async ({
  page,
}) => {
  await page.goto(`/location/pallet-town`);
  await expect(page.getByText(`kanto - Yellow`)).toBeVisible();
  await page.goto(`/location/pallet-town?game=red`);
  await expect(page.getByText(`kanto - Red`)).toBeVisible();
});
