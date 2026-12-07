import { test as base, expect, type Page } from '@playwright/test';
import { createFreshUser, deleteClerkUser, type ClerkTestUser } from './fresh-user';
import en from '../messages/en.json' with { type: 'json' };

/** Waits until React has hydrated the page, see components/hydration-marker.tsx. */
export async function waitForHydration(page: Page): Promise<void> {
  await page.locator('html[data-hydrated="true"]').waitFor({ state: 'attached' });
}

/**
 * Playwright's test, with a page that waits for hydration after every goto and reload.
 * Without that, a test can click a button before React handles clicks, and nothing happens.
 */
export const test = base.extend<{ freshUser: ClerkTestUser }>({
  /** A Clerk user of the test's own, deleted after it; see fresh-user.ts. */
  // eslint-disable-next-line no-empty-pattern -- Playwright fixtures must destructure.
  freshUser: async ({}, provide) => {
    const user = await createFreshUser();
    await provide(user);
    await deleteClerkUser(user.id);
  },

  page: async ({ page }, provide) => {
    const goto = page.goto.bind(page);
    const reload = page.reload.bind(page);
    page.goto = async (...args) => {
      const response = await goto(...args);
      await waitForHydration(page);
      return response;
    };
    page.reload = async (...args) => {
      const response = await reload(...args);
      await waitForHydration(page);
      return response;
    };
    await provide(page);
  },
});

export { expect };

/** Whether the page is as narrow as a phone, where the map's panels open differently (§6.1). */
export function isNarrow(page: Page): boolean {
  return (page.viewportSize()?.width ?? 1280) < 640;
}

/** Opens the map's left panel on a wide screen, unless it is open. */
export async function openLeftPanel(page: Page): Promise<void> {
  const toggle = page.getByRole('button', { name: en.workspace.toggleLeftPanel });
  if ((await toggle.getAttribute('aria-expanded')) !== 'true') await toggle.click();
}

/**
 * Chooses an item of Clerk's account menu. Clerk renders the menu again while it settles, so an
 * item can leave the page under the click; the menu is then opened and the item clicked again.
 */
export async function chooseFromAccountMenu(page: Page, item: string): Promise<void> {
  // A signed-in user on the landing page is sent to the map once Clerk has refreshed the page.
  if (new URL(page.url()).pathname === '/') await page.waitForURL(/\/map$/);
  // The map of a phone has an account screen instead (§6.1).
  if (page.url().includes('/map') && isNarrow(page)) {
    await page.getByRole('button', { name: en.workspace.account.open }).click();
    await page.getByRole('link', { name: item }).click();
    return;
  }
  // On the map the account menu opens from the account at the bottom of the left panel (§6.1).
  const onMap = page.url().includes('/map');
  if (onMap) await openLeftPanel(page);
  const menuButton = onMap
    ? page.getByRole('button', { name: en.workspace.account.menu })
    : page.getByRole('button', { name: /open user menu/i });
  // Exactly, so that the map's "Map settings" button is not taken for "Settings".
  const entry = page.getByRole('button', { name: item, exact: true });
  await expect(async () => {
    if (!(await entry.isVisible())) await menuButton.click();
    await entry.click({ timeout: 2_000 });
  }).toPass({ timeout: 15_000 });
}
