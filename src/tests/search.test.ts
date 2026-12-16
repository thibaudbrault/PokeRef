import { expect, test } from '@playwright/test';

test(`Should find any resource with the global search`, async ({ page }) => {
  await page.goto(`/moves`);
  await page.keyboard.press(`Control+k`);
  const input = page.getByRole(`dialog`).getByRole(`combobox`);
  await expect(input).toBeFocused();
  await input.fill(`thunderbolt`);
  await expect(
    page.getByRole(`option`, { name: /^thunderbolt\s*Move$/i }),
  ).toBeVisible();
  await input.press(`Enter`);
  await expect(page).toHaveURL(/\/move\/thunderbolt/);
});

test(`Should open the global search from the header`, async ({ page }) => {
  await page.goto(`/`);
  await page.getByTestId(`searchBtn`).click();
  await page.getByRole(`dialog`).getByRole(`combobox`).fill(`mr mime`);
  await page.getByRole(`option`, { name: /^mr mime\s*Pokémon$/i }).click();
  await expect(page).toHaveURL(/\/pokemon\/mr-mime/);
});
