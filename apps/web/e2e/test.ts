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
 * Waits for the sign-in form, which is on the landing page (§6.1, FR-AUTH-002). The first visit
 * compiles the page on the development server, hence the long timeout.
 */
export async function expectSignInForm(page: Page): Promise<void> {
  await expect(page).toHaveURL((url) => url.pathname === '/', { timeout: 15_000 });
  await expect(page.getByLabel(/email address/i)).toBeVisible({ timeout: 15_000 });
}
