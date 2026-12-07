import { clerk } from '@clerk/testing/playwright';
import type { CurrentUser } from '@flanr/shared';
import type { Locator, Page } from '@playwright/test';
import en from '../messages/en.json' with { type: 'json' };
import { e2eCities } from './database';
import type { ClerkTestUser } from './fresh-user';
import { expect, isNarrow, test } from './test';
import { callApiAsUser, fetchApiAsUser } from './users';

// The map workspace (FR-MAP-008, SRS §6.1). As in map.spec.ts, the tests run without a Mapbox
// token: they check the panels, lists and legends around the map, not the map itself.
const workspace = en.workspace;
const legend = en.map.legend;
const { cologne } = e2eCities;
const { visited, lived, planned } = e2eCities.map;

const todayUtc = () => new Date().toISOString().slice(0, 10);

/** A fresh user who visited Leverkusen twice today, lives in Monheim and plans Zons. */
async function signInWithCities(page: Page, user: ClerkTestUser): Promise<CurrentUser> {
  await page.goto('/');
  await clerk.signIn({ page, emailAddress: user.emailAddress });
  await clerk.loaded({ page });
  for (let visit = 0; visit < 2; visit += 1) {
    expect(
      await callApiAsUser(page, 'POST', '/v1/visits', { cityId: visited, date: todayUtc() }),
    ).toBe(201);
  }
  expect(await callApiAsUser(page, 'PUT', `/v1/lived-cities/${lived}`, { isCurrent: false })).toBe(
    200,
  );
  expect(await callApiAsUser(page, 'PUT', `/v1/planned-cities/${planned}`)).toBe(200);
  return (await (await fetchApiAsUser(page, 'GET', '/v1/me')).json()) as CurrentUser;
}

const cityPanel = (page: Page, city: string) =>
  page.getByRole('complementary', { name: workspace.panel.label.replace('{city}', city) });
const leftPanel = (page: Page) => page.getByRole('complementary', { name: workspace.leftPanel });

/** Opens the user's lists: the left panel, or on a phone the account screen (§6.1). */
async function openLists(page: Page) {
  const button = isNarrow(page) ? workspace.account.open : workspace.toggleLeftPanel;
  await page.getByRole('button', { name: button }).click();
}

test('a guest goes from the landing page to the map and opens a city (FR-MAP-008, FR-MAP-004)', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(en.home.title);
  await page.getByRole('link', { name: en.home.explore }).click();
  await expect(page).toHaveURL(/\/map$/);
  // No personal data for a guest: the left panel offers to sign in.
  await openLists(page);
  await expect(leftPanel(page)).toContainText(workspace.guest);
  await expect(page.getByRole('radio', { name: en.map.mode.visits })).toHaveCount(0);

  // A city panel by its URL, as a click on the city's name opens it.
  await page.goto(`/map/cities/${cologne}`);
  const panel = cityPanel(page, 'Köln');
  await expect(panel.getByRole('heading', { level: 1 })).toHaveText('Köln');
  await expect(panel).toContainText('7.83');
  // Logging a visit asks a guest to sign in or sign up.
  await panel.getByRole('button', { name: en.city.logVisit }).click();
  await expect(page.getByRole('dialog', { name: en.city.signInPrompt.visitTitle })).toBeVisible();
});

test('the search bar above the map opens a found city (FR-SRCH-001, FR-MAP-004, §6.1)', async ({
  page,
}) => {
  await page.goto('/map');
  await expect(page.getByRole('button', { name: workspace.north })).toBeVisible();
  const search = page.getByRole('combobox', { name: workspace.search.label });
  await search.fill('Cologne');
  await page.getByRole('option', { name: /Köln/ }).click();
  await expect(page).toHaveURL(new RegExp(`/map/cities/${cologne}$`));
  await expect(cityPanel(page, 'Köln').getByRole('heading', { level: 1 })).toHaveText('Köln');
  await expect(search).toHaveValue('');
});

test('the city panel expands to the city page and the page leads back to the map (FR-MAP-004)', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'On a phone the expand button fills the screen with the panel instead');
  await page.goto(`/map/cities/${cologne}`);
  await cityPanel(page, 'Köln').getByRole('link', { name: workspace.panel.expand }).click();
  await expect(page).toHaveURL(new RegExp(`/cities/${cologne}$`));
  // The full page, which is compiled on its first visit in development.
  const showOnMap = page.getByRole('link', { name: workspace.showOnMap });
  await expect(showOnMap).toBeVisible({ timeout: 15_000 });
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Köln');

  await showOnMap.click();
  await expect(page).toHaveURL(new RegExp(`/map/cities/${cologne}$`));
  await cityPanel(page, 'Köln').getByRole('link', { name: workspace.panel.close }).click();
  await expect(page).toHaveURL(/\/map$/);
  await expect(cityPanel(page, 'Köln')).toHaveCount(0);
});

test('on a phone the city panel fills the screen in place and the city page leads back to the map (FR-MAP-004)', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, 'The panel is a sheet on phones only');
  await page.goto(`/map/cities/${cologne}`);
  const panel = cityPanel(page, 'Köln');
  const back = panel.getByRole('button', { name: workspace.panel.backToMap });
  await expect(panel).toBeVisible();

  // Dragged up, the sheet fills the screen without leaving the map.
  await dragUp(panel);
  await expect(back).toBeVisible();
  await expect(page).toHaveURL(new RegExp(`/map/cities/${cologne}$`));
  await back.click();
  await expect(back).toHaveCount(0);

  // The expand button does the same on a phone.
  await panel.getByRole('link', { name: workspace.panel.expand }).click();
  await expect(back).toBeVisible();
  await expect(page).toHaveURL(new RegExp(`/map/cities/${cologne}$`));

  // The full city page, opened from a link, has its own way back to the map.
  await page.goto(`/cities/${cologne}`);
  await page.getByRole('link', { name: workspace.panel.backToMap }).click();
  await expect(page).toHaveURL(new RegExp(`/map/cities/${cologne}$`));
  await expect(cityPanel(page, 'Köln')).toBeVisible();
});

/** A finger that drags the element up by most of the screen, as touch events. */
async function dragUp(element: Locator) {
  const box = await element.boundingBox();
  if (!box) throw new Error('The element is not shown');
  const x = box.x + box.width / 2;
  const y = box.y + 40;
  const touch = (clientY: number) => [{ identifier: 1, clientX: x, clientY }];
  await element.dispatchEvent('touchstart', { touches: touch(y), changedTouches: touch(y) });
  for (let up = 20; up <= 600; up += 20) {
    await element.dispatchEvent('touchmove', {
      touches: touch(y - up),
      changedTouches: touch(y - up),
    });
  }
}

test('the city panel opens the links of the city to copy (FR-CITY-011)', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto(`/map/cities/${cologne}`);
  const share = en.city.share;

  await cityPanel(page, 'Köln').getByRole('button', { name: share.open }).click();
  const dialog = page.getByRole('dialog', { name: share.title.replace('{city}', 'Köln') });
  const copyPage = share.copy.replace('{link}', share.page);
  await dialog.getByRole('button', { name: copyPage }).click();
  await expect(
    dialog.getByRole('button', { name: share.copied.replace('{link}', share.page) }),
  ).toBeVisible();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(new URL(copied).pathname).toBe(`/cities/${cologne}`);
  // The other links are there to copy too.
  await expect(
    dialog.getByRole('button', { name: share.copy.replace('{link}', en.city.wikipedia) }),
  ).toBeVisible();
});

test('the city panel is not indexed and points to the city page (NFR-SEO-003)', async ({
  page,
}) => {
  await page.goto(`/map/cities/${cologne}`);

  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    new RegExp(`/cities/${cologne}$`),
  );
});

test('a signed-in user sees their cities and lists next to the map (FR-MAP-008)', async ({
  page,
  freshUser,
}) => {
  await signInWithCities(page, freshUser);
  // The landing page sends a signed-in user to the map.
  await page.goto('/');
  await expect(page).toHaveURL(/\/map$/);

  // The modes and their legends (FR-MAP-005), behind the map settings button.
  const settings = page.getByRole('button', { name: workspace.controls });
  await settings.click();
  const legendList = page.getByRole('list', { name: legend.title });
  await expect(legendList.getByRole('listitem').filter({ hasText: legend.lived })).toHaveText(
    new RegExp(`${legend.lived}\\s*1$`),
  );
  await page.getByRole('radio', { name: en.map.mode.population }).click();
  await expect(
    legendList.getByRole('listitem').filter({ hasText: legend.population100k }),
  ).toHaveText(new RegExp(`${legend.population100k}\\s*1$`));
  await page.getByRole('switch', { name: workspace.values }).check();
  // Small markers have no room for values.
  await page.getByRole('switch', { name: workspace.smallMarkers }).check();
  await expect(page.getByRole('switch', { name: workspace.values })).toBeDisabled();
  await page.getByRole('switch', { name: workspace.smallMarkers }).uncheck();
  // Without the visited cities the options for them are off limits.
  await page.getByRole('switch', { name: workspace.showVisited }).uncheck();
  await expect(page.getByRole('switch', { name: workspace.boundaries })).toBeDisabled();
  await expect(page.getByRole('switch', { name: workspace.cityMarkers })).toBeEnabled();
  await page.getByRole('switch', { name: workspace.showVisited }).check();
  // The legend folds and stays folded.
  await page.getByRole('button', { name: legend.title }).click();
  await expect(legendList).toBeHidden();
  await page.getByRole('button', { name: legend.title }).click();
  // The choice is remembered in this browser.
  await page.reload();
  await settings.click();
  await expect(page.getByRole('radio', { name: en.map.mode.population })).toBeChecked();
  await expect(page.getByRole('switch', { name: workspace.values })).toBeChecked();
  await page.keyboard.press('Escape');

  // The Visited list opens a city's panel.
  await openLists(page);
  const visitedList = leftPanel(page).getByRole('list', { name: workspace.lists.visited });
  await expect(visitedList.getByRole('listitem')).toHaveCount(2);
  await expect(visitedList).toContainText(workspace.lists.livedIn);
  await visitedList.getByRole('button', { name: /Leverkusen/ }).click();
  await expect(page).toHaveURL(new RegExp(`/map/cities/${visited}$`));
  await expect(cityPanel(page, 'Leverkusen')).toBeVisible();

  // The Planned list.
  if (!(await leftPanel(page).isVisible())) await openLists(page);
  await leftPanel(page)
    .getByRole('tab', { name: /Planned/ })
    .click();
  await expect(leftPanel(page).getByRole('list', { name: workspace.lists.planned })).toContainText(
    'Zons',
  );
});
