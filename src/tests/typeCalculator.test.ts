import { expect, test } from '@playwright/test';

test(`Should show the weaknesses of a type combination`, async ({ page }) => {
  await page.goto(`/type-calculator`);
  await page.getByRole(`button`, { name: `fire`, exact: true }).click();
  await page.getByRole(`button`, { name: `flying`, exact: true }).click();
  await expect(page).toHaveURL(/types=fire%2Cflying|types=fire,flying/);
  const veryWeak = page.locator(`dt`, { hasText: `4×` }).locator(`..`);
  await expect(veryWeak.getByRole(`link`, { name: `rock` })).toBeVisible();
  const immune = page.locator(`dt`, { hasText: `0×` }).locator(`..`);
  await expect(immune.getByRole(`link`, { name: `ground` })).toBeVisible();
});

test(`Should show the coverage of attacking types`, async ({ page }) => {
  await page.goto(`/type-calculator?mode=offense&attack=ice,ground`);
  const notVeryEffective = page
    .locator(`dt`, { hasText: `not very effective` })
    .locator(`..`);
  await expect(
    notVeryEffective.getByRole(`link`, { name: `steel` }),
  ).toHaveCount(0);
  const superEffective = page
    .locator(`dt`, { hasText: `super effective` })
    .locator(`..`);
  await expect(
    superEffective.getByRole(`link`, { name: `dragon` }),
  ).toBeVisible();
});
