import { expect, test } from '@playwright/test';

test(`Should render the Pokémon page on the server`, async ({ request }) => {
  const res = await request.get(`/pokemon/pikachu`);
  expect(res.status()).toBe(200);
  const html = await res.text();
  expect(html).toContain(
    `<title data-next-head="">Pikachu | Pokémon | PokéRef</title>`,
  );
  expect(html).toContain(`Base stats`);
});

test(`Should return a 404 for an unknown Pokémon`, async ({ request }) => {
  const res = await request.get(`/pokemon/not-a-pokemon`);
  expect(res.status()).toBe(404);
});

test(`Should show every branch of an evolution chain`, async ({ page }) => {
  await page.goto(`/pokemon/wurmple`);
  const evolution = page.locator(`#evolution`);
  for (const name of [`silcoon`, `cascoon`, `beautifly`, `dustox`]) {
    await expect(evolution.getByRole(`link`, { name })).toBeVisible();
  }
});

test(`Should list the moves learned by level up`, async ({ page }) => {
  // The moves are loaded when their section is displayed
  await page.goto(`/pokemon/pikachu#moves`);
  await expect(
    page.locator(`#moves`).getByRole(`link`, { name: `thunder shock` }),
  ).toBeVisible();
});

test(`Should only offer the games where the Pokémon can be found`, async ({
  page,
}) => {
  await page.goto(`/pokemon/wyrdeer`);
  await expect(
    page
      .locator(`#generations`)
      .getByRole(`button`, { name: `Gen VIII`, exact: true }),
  ).toBeVisible();
  await expect(
    page
      .locator(`#generations`)
      .getByRole(`button`, { name: `Gen I`, exact: true }),
  ).toHaveCount(0);
});

test(`Should show the moves of the game in the URL`, async ({ page }) => {
  await page.goto(`/pokemon/pikachu?game=brilliant-diamond#moves`);
  await expect(page.locator(`#moves tbody tr`).first()).toBeVisible();
  await expect(page.getByText(`Brilliant Diamond`).first()).toBeVisible();
});

test(`Should load the bottom sections when they are displayed`, async ({
  page,
}) => {
  const encounters: string[] = [];
  page.on(`request`, (request) => {
    if (request.url().includes(`/encounters`)) {
      encounters.push(request.url());
    }
  });
  await page.goto(`/pokemon/pikachu`);
  await expect(page.getByRole(`heading`, { name: `Base stats` })).toBeVisible();
  expect(encounters).toHaveLength(0);
  await page.goto(`/pokemon/pikachu#locations`);
  await expect(
    page.getByRole(`heading`, { name: `Locations`, exact: true }),
  ).toBeInViewport();
  expect(encounters.length).toBeGreaterThan(0);
});

test(`Should show the competitive sets`, async ({ page }) => {
  await page.goto(`/pokemon/garchomp?game=scarlet#competitive`);
  const section = page.locator(`#competitive`);
  await expect(section.getByRole(`tablist`)).toBeVisible();
  await expect(section.getByText(`Move 1:`).first()).toBeVisible();
  await expect(section.getByText(/EVs:/).first()).toBeVisible();
});
