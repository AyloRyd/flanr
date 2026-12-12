import { clerk } from '@clerk/testing/playwright';
import en from '../messages/en.json' with { type: 'json' };
import { e2eCities } from './database';
import { expect, test } from './test';
import { callApiAsUser } from './users';

const texts = en.statistics;

/** The number of a summary tile. */
const tile = (page: import('@playwright/test').Page, label: string) =>
  page.getByRole('term').filter({ hasText: label }).locator('xpath=following-sibling::dd');

test.beforeEach(async ({ page, freshUser }) => {
  await page.goto('/');
  await clerk.signIn({ page, emailAddress: freshUser.emailAddress });
  await clerk.loaded({ page });
});

test('the own statistics follow the chosen period (FR-STAT-001, FR-STAT-007)', async ({ page }) => {
  const today = new Date().toISOString().slice(0, 10);
  const logVisit = (cityId: number, date: string | null) =>
    callApiAsUser(page, 'POST', '/v1/visits', {
      cityId,
      date,
      beforeRegistration: date === null,
    });
  expect(await logVisit(e2eCities.cologne, today)).toBe(201);
  expect(await logVisit(e2eCities.point, null)).toBe(201);

  await page.goto('/me');
  await expect(page).toHaveURL(/\/users\/[^/]+\/statistics$/);
  await expect(tile(page, texts.summary.cities)).toHaveText('2');
  await expect(tile(page, texts.summary.livedIn)).toHaveText('0');

  await page.getByRole('link', { name: texts.period.year }).click();
  await expect(page).toHaveURL(/from=\d{4}-01-01/);
  await expect(tile(page, texts.summary.cities)).toHaveText('1');
  await expect(tile(page, texts.summary.livedIn)).toHaveCount(0);
  await expect(page.getByText(/1 more visit may lie in this period/)).toBeVisible();
  await expect(page.getByRole('link', { name: 'Köln' }).first()).toBeVisible();
});

test('a guest sees the statistics of a public profile (FR-STAT-007, FR-AUTH-001)', async ({
  page,
  browser,
}) => {
  await page.goto('/me');
  await expect(page).toHaveURL(/\/users\/[^/]+\/statistics$/);
  const address = page.url();

  const guest = await browser.newPage();
  await guest.goto(address);
  await expect(guest.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(guest.getByText(texts.empty)).toBeVisible();
  await guest.close();
});
