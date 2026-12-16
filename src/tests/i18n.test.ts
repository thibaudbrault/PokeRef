import { expect, test } from '@playwright/test';

test(`Should translate the interface into French`, async ({ page }) => {
  await page.goto(`/fr`);
  await expect(page.locator(`html`)).toHaveAttribute(`lang`, `fr`);
  await expect(
    page.getByRole(`link`, { name: `Capacités` }).first(),
  ).toBeVisible();
  await expect(page.getByText(`Génération`).first()).toBeVisible();
});

test(`Should show the French names of the Pokémon`, async ({ page }) => {
  await page.goto(`/fr/pokemon/bulbasaur`);
  await expect(page).toHaveTitle(/Bulbizarre/);
  await expect(page.getByRole(`heading`, { name: `Bulbizarre` })).toBeVisible();
  await expect(
    page.getByRole(`link`, { name: `Plante` }).first(),
  ).toBeVisible();
});

test(`Should switch between English and French`, async ({ page }) => {
  await page.goto(`/type-calculator`);
  await page.getByRole(`link`, { name: `Voir le site en français` }).click();
  await expect(page).toHaveURL(/\/fr\/type-calculator/);
  await page.getByRole(`button`, { name: `Feu`, exact: true }).click();
  await expect(page).toHaveURL(/types=fire/);
  await expect(page.getByText(`Dégâts reçus par un Pokémon Feu`)).toBeVisible();
});

test(`Should serve the French names`, async ({ request }) => {
  const names = await (await request.get(`/api/names/fr`)).json();
  expect(names.pokemon.pikachu).toBe(`Pikachu`);
  expect(names.move.thunderbolt).toBe(`Tonnerre`);
  expect((await request.get(`/api/names/en`)).status()).toBe(400);
});
