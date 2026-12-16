import { expect, test } from '@playwright/test';

test(`Should show the natures by stat`, async ({ page }) => {
  await page.goto(`/natures`);
  const grid = page.getByRole(`region`, { name: `Natures by stat` });
  // Adamant raises Attack and lowers Special Attack
  const row = grid.getByRole(`row`, { name: /\+Attack/ });
  await expect(row.getByRole(`cell`).nth(2)).toHaveText(`adamant`);
});

test(`Should show the French names of the natures`, async ({ page }) => {
  await page.goto(`/fr/natures`);
  const list = page.getByRole(`region`, { name: `Liste des natures` });
  await expect(list.getByText(`Rigide`)).toBeVisible();
  await expect(list.getByText(`Adamant`)).toHaveCount(0);
});

test(`Should keep the favorite Pokémon`, async ({ page }) => {
  await page.goto(`/pokemon/pikachu`);
  const star = page.getByRole(`button`, { name: `Favorite: pikachu` });
  await expect(star).toHaveAttribute(`aria-pressed`, `false`);
  await star.click();
  await expect(star).toHaveAttribute(`aria-pressed`, `true`);
  // The favorites survive a reload and filter the Pokédex
  await page.goto(`/`);
  await page.getByRole(`button`, { name: `My favorites` }).click();
  await expect(page).toHaveURL(/favorites=1/);
  await expect(page.locator(`[data-test-id="pokemonElement"]`)).toHaveCount(1);
  await expect(page.getByRole(`link`, { name: `pikachu` })).toBeVisible();
  // Removing the last favorite empties the list
  await page.getByRole(`button`, { name: `Favorite: pikachu` }).click();
  await expect(page.getByText(`No favorites yet`)).toBeVisible();
});

test(`Should compare Pokémon`, async ({ page }) => {
  await page.goto(`/compare?pokemon=pikachu`);
  await page.getByLabel(/Add a Pokémon/).fill(`raich`);
  await page.getByRole(`option`, { name: `raichu`, exact: true }).click();
  await expect(page).toHaveURL(
    /pokemon=pikachu%2Craichu|pokemon=pikachu,raichu/,
  );
  const speed = page.getByRole(`row`, { name: /^Speed/ });
  await expect(speed.getByRole(`cell`)).toHaveText([`90`, `110`]);
  await page.getByRole(`button`, { name: `Remove pikachu` }).click();
  await expect(page.getByRole(`columnheader`, { name: /pikachu/ })).toHaveCount(
    0,
  );
});

test(`Should find the weaknesses of a team`, async ({ page }) => {
  // Three Pokémon weak to Ground and none resisting it
  await page.goto(`/team?pokemon=pikachu,charmander,geodude`);
  const threats = page.locator(`dt`, { hasText: `Several members weak` });
  await expect(
    threats.locator(`..`).getByRole(`link`, { name: `ground` }),
  ).toBeVisible();
  // The team is saved: it comes back without the URL
  await page.goto(`/team`);
  await expect(page).toHaveURL(/pokemon=pikachu/);
  await expect(page.getByRole(`link`, { name: `geodude` })).toBeVisible();
});

test(`Should add a Pokémon to the team from its page`, async ({ page }) => {
  await page.goto(`/pokemon/eevee`);
  await page.getByRole(`link`, { name: `Add to a team` }).click();
  await expect(page).toHaveURL(/team\?pokemon=eevee$/);
  await expect(page.getByRole(`link`, { name: `eevee` })).toBeVisible();
});
