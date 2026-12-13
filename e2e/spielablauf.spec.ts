import AxeBuilder from '@axe-core/playwright';
import { sampleDefinition } from '@jeopardy/game-core';
import { expect, test } from './fixtures';
import {
  chooseCategory,
  clueCard,
  columnNames,
  revealAnswer,
  scoredClueCard,
  settleButton,
  startGame,
  vetoButton,
} from './helpers';

test('fertiges JSON-Spiel lässt sich auch ohne Fragen-API importieren und spielen', async ({
  page,
}) => {
  await page.route('**/api/v1/**', (route) => route.abort());
  await page.goto('/');
  await page.getByLabel('JSON-Datei auswählen').setInputFiles({
    name: 'fertiges-spiel.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(sampleDefinition)),
  });
  await expect(page.getByText(/Eigenes Fragenset geladen: Testthema/)).toBeVisible();
  await page.getByRole('button', { name: 'Spiel starten' }).click();
  await expect(page.getByRole('button', { name: /Punkte$/ })).toHaveCount(25);
  await clueCard(page, 0, 100).click();
  await revealAnswer(page);
  await settleButton(page, 'Team A').click();
  await expect(scoredClueCard(page, 0, 100)).toBeDisabled();
});

test('spielfeld passt ohne scrollen auf einen bildschirm', async ({ page }) => {
  await startGame(page);

  const scrollHeight = await page.evaluate(() => document.documentElement.scrollHeight);
  const clientHeight = await page.evaluate(() => document.documentElement.clientHeight);

  expect(scrollHeight).toBeLessThanOrEqual(clientHeight + 1);
});

test('spielfeld zeigt fünf gezogene spalten und 25 karten', async ({ page }) => {
  await startGame(page);

  await expect(page.getByRole('button', { name: /Punkte$/ })).toHaveCount(25);

  // Welche Rubriken gezogen werden, entscheidet der Zufall – fünf verschiedene
  // Spalten mit je fünf Karten müssen es aber immer sein.
  const spalten = await columnNames(page);
  expect(spalten).toHaveLength(5);
  expect(new Set(spalten).size).toBe(5);

  for (const name of spalten) {
    await expect(page.getByText(name, { exact: true })).toBeVisible();
  }
});

test('lange kategorienamen bleiben in ihrer spalte', async ({ page }) => {
  // Diese Kategorie führt die längsten Rubriknamen ("Nationalsozialismus",
  // "DDR und Bundesrepublik") – sie müssen getrennt werden statt überzulaufen.
  await page.goto('/');
  await chooseCategory(page, 'Historische Persönlichkeiten');
  await page.getByRole('button', { name: 'Spiel starten' }).click();

  const spalten = await columnNames(page);
  expect(spalten).toHaveLength(5);

  for (const name of spalten) {
    const kopf = page.getByText(name, { exact: true });
    await expect(kopf).toBeVisible();
    const laeuftUeber = await kopf.evaluate((el) => el.scrollWidth > el.clientWidth);
    expect(laeuftUeber).toBe(false);
  }
});

test('teamname lässt sich am spielfeld ändern und wirkt auf die punktebuttons', async ({
  page,
}) => {
  await startGame(page);

  const nameField = page.getByRole('textbox', { name: 'Name von Team A' });
  await nameField.fill('Die Adler');
  await nameField.blur();

  await clueCard(page, 0, 100).click();
  await revealAnswer(page);

  await expect(settleButton(page, 'Die Adler')).toBeVisible();
  await expect(settleButton(page, 'Team A')).toHaveCount(0);
});

test('laufendes spiel übersteht neuladen und lässt sich fortsetzen', async ({ page }) => {
  await startGame(page);
  await clueCard(page, 0, 100).click();
  await revealAnswer(page);
  await settleButton(page, 'Team A').click();

  // Auf das entprellte Speichern der Wertung warten (nicht nur des Spielstarts).
  await page.waitForFunction(() => {
    const raw = localStorage.getItem('jeopardy:v1:state');
    if (!raw) return false;
    try {
      const parsed = JSON.parse(raw) as { events?: unknown[] };
      return Array.isArray(parsed.events) && parsed.events.length > 0;
    } catch {
      return false;
    }
  });

  await page.reload();
  await expect(page.getByText('Team A: 100 Punkte')).toBeAttached();
  await expect(scoredClueCard(page, 0, 100)).toBeDisabled();

  // Über die Startseite wird dasselbe Spiel zum Fortsetzen angeboten.
  await page.goto('/');
  await expect(page.getByText('Laufendes Spiel gefunden')).toBeVisible();
  await page.getByRole('button', { name: 'Fortsetzen' }).click();

  await expect(page.getByText('Team A: 100 Punkte')).toBeAttached();
});

test('startseite und spielfeld sind ohne barrieren bedienbar', async ({ page }) => {
  await page.goto('/');
  const startseite = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
  expect(startseite.violations).toEqual([]);

  await startGame(page);
  const spielfeld = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
  expect(spielfeld.violations).toEqual([]);

  await clueCard(page, 0, 100).click();
  const dialog = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
  expect(dialog.violations).toEqual([]);
});

test('frage-popup passt bei acht teams ohne scrollen auf einen bildschirm', async ({ page }) => {
  await startGame(page, 8);
  await clueCard(page, 0, 500).click();

  const dialog = page.locator('dialog[open]');
  await expect(dialog).toBeVisible();

  // Sieben Veto-Knöpfe, Countdown, Frage und Hauptaktion gleichzeitig im Dialog.
  await expect(page.getByRole('button', { name: /^Veto:/ })).toHaveCount(7);

  const scrollt = await dialog.evaluate((el) => el.scrollHeight > el.clientHeight + 1);
  expect(scrollt).toBe(false);

  // Auch die Wertung mit acht Beteiligten bleibt im Rahmen.
  for (const team of ['Team B', 'Team C', 'Team D', 'Team E', 'Team F', 'Team G', 'Team H']) {
    await vetoButton(page, team).click();
  }
  await revealAnswer(page);

  await expect(page.getByText('Wer lag richtig?')).toBeVisible();
  const scrolltWertung = await dialog.evaluate((el) => el.scrollHeight > el.clientHeight + 1);
  expect(scrolltWertung).toBe(false);
});
