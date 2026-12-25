import { clerk } from '@clerk/testing/playwright';
import type { CurrentUser } from '@flanr/shared';
import type { Page } from '@playwright/test';
import en from '../messages/en.json' with { type: 'json' };
import { e2eCities } from './database';
import type { ClerkTestUser } from './fresh-user';
import { expect, test } from './test';
import { callApiAsUser, fetchApiAsUser } from './users';

// The statistics page (FR-STAT-001, FR-STAT-007). Every test has a fresh user of its own, so
// the numbers are those of the visits it logs.
const stats = en.stats;
const [hilden, solingen] = e2eCities.stats;

const day = (date: Date) => date.toISOString().slice(0, 10);
const monthName = (date: Date) =>
  new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(date);

const today = new Date();
// The 1st of the month before, which is always before today.
const lastMonth = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - 1, 1));

/** A fresh user who visited Hilden and Solingen today and Hilden last month. */
async function signInWithVisits(page: Page, user: ClerkTestUser): Promise<CurrentUser> {
  await page.goto('/');
  await clerk.signIn({ page, emailAddress: user.emailAddress });
  await clerk.loaded({ page });
  for (const [cityId, date] of [
    [hilden, day(today)],
    [solingen, day(today)],
    [hilden, day(lastMonth)],
  ] as const) {
    expect(await callApiAsUser(page, 'POST', '/v1/visits', { cityId, date })).toBe(201);
  }
  return (await (await fetchApiAsUser(page, 'GET', '/v1/me')).json()) as CurrentUser;
}

test('the statistics show a period chosen on the ruler (FR-STAT-001, FR-STAT-007)', async ({
  page,
  freshUser,
}) => {
  const me = await signInWithVisits(page, freshUser);

  // The left panel's link knows no username: it goes through /me/stats.
  await page.goto('/me/stats');
  await expect(page).toHaveURL(`/users/${me.username}/stats`);
  await expect(page.getByRole('heading', { name: stats.period.allTime, level: 2 })).toBeVisible();
  await expect(page.getByText('3 visits to 2 cities in 1 country.')).toBeVisible();

  const month = monthName(today);
  await page.getByRole('button', { name: `${month}: 2 visits` }).click();
  await expect(page).toHaveURL(/\?from=\d{4}-\d{2}&to=\d{4}-\d{2}$/);
  await expect(page.getByRole('heading', { name: month, level: 2 })).toBeVisible();
  await expect(page.getByText('2 visits to 2 cities in 1 country.')).toBeVisible();
  // Solingen is new this month; Hilden was visited the month before.
  await expect(page.getByText('1 new city', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: stats.period.allTime }).click();
  await expect(page).toHaveURL(`/users/${me.username}/stats`);
  await expect(page.getByText('3 visits to 2 cities in 1 country.')).toBeVisible();
});

test('the tabs list every city and country of the period (FR-STAT-007)', async ({
  page,
  freshUser,
}) => {
  const me = await signInWithVisits(page, freshUser);
  await page.goto(`/users/${me.username}/stats`);
  const tabs = page.getByRole('navigation', { name: stats.tabs.label });

  await tabs.getByRole('link', { name: stats.tabs.countries }).click();
  await expect(page).toHaveURL(`/users/${me.username}/stats/countries`);
  const countries = page.getByRole('table', { name: stats.countryTable.caption });
  await countries.getByRole('link', { name: 'Germany' }).click();

  // A country opens the city table with its cities, the most visited first.
  await expect(page).toHaveURL(`/users/${me.username}/stats/cities?country=DE`);
  await expect(page.getByRole('combobox', { name: stats.cityTable.country })).toHaveValue('DE');
  const cities = page.getByRole('table', { name: stats.cityTable.caption });
  await expect(cities.getByRole('link')).toHaveText(['Hilden', 'Solingen']);
  await page.getByRole('searchbox', { name: stats.cityTable.search }).fill('soli');
  await expect(cities.getByRole('link')).toHaveText(['Solingen']);

  // The tabs switch in the browser, and the back button returns to the previous one.
  await page.goBack();
  await expect(page).toHaveURL(`/users/${me.username}/stats/countries`);
  await expect(countries).toBeVisible();

  // A chosen period keeps the tab: last month only Hilden was visited.
  await tabs.getByRole('link', { name: stats.tabs.cities }).click();
  await page.getByRole('button', { name: `${monthName(lastMonth)}: 1 visit` }).click();
  await expect(page).toHaveURL(
    new RegExp(`/users/${me.username}/stats/cities\\?from=\\d{4}-\\d{2}&to=\\d{4}-\\d{2}$`),
  );
  await expect(cities.getByRole('link')).toHaveText(['Hilden']);
});

test('a private profile shows its statistics only to its owner (FR-PRIV-001)', async ({
  page,
  browser,
  freshUser,
}) => {
  const me = await signInWithVisits(page, freshUser);
  expect(await callApiAsUser(page, 'PATCH', '/v1/me', { profileVisibility: 'private' })).toBe(200);

  await page.goto(`/users/${me.username}/stats`);
  await expect(page.getByText('3 visits to 2 cities in 1 country.')).toBeVisible();

  const guest = await browser.newPage();
  await guest.goto(`/users/${me.username}/stats`);
  await expect(
    guest.getByText(stats.privateProfile.replace('{name}', me.displayName)),
  ).toBeVisible();
  await expect(guest.getByText('3 visits to 2 cities in 1 country.')).toHaveCount(0);
  await guest.close();
});
