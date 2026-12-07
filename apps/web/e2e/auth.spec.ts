import { clerk, setupClerkTestingToken } from '@clerk/testing/playwright';
import en from '../messages/en.json' with { type: 'json' };
import { signInTestUser } from './users';
import { expect, isNarrow, openLeftPanel, test } from './test';

const signInButton = (page: import('@playwright/test').Page) =>
  page.getByRole('button', { name: en.auth.signIn });

test('a guest sees the sign-in button and reaches the sign-in form (FR-AUTH-001)', async ({
  page,
}) => {
  await setupClerkTestingToken({ page });
  await page.goto('/');
  // The button only works once Clerk has loaded in the browser.
  await clerk.loaded({ page });

  await signInButton(page).click();

  // The first visit of the sign-in page compiles it on the development server.
  await expect(page).toHaveURL(/\/sign-in/, { timeout: 15_000 });
  await expect(page.getByRole('heading', { name: /sign in/i })).toBeVisible();
  await expect(page.getByLabel(/email address/i)).toBeVisible();
});

test('the sign-up page shows the sign-up form', async ({ page }) => {
  await setupClerkTestingToken({ page });
  await page.goto('/sign-up');

  await expect(page).toHaveTitle(`${en.auth.signUpTitle} | ${en.app.name}`);
  await expect(page.getByLabel(/email address/i)).toBeVisible();
});

test('a user signs in, sees the account menu and signs out (FR-AUTH-007)', async ({
  page,
}, testInfo) => {
  await page.goto('/');
  await signInTestUser(page, testInfo, 'signOut');
  await page.reload();
  // Clerk draws its account menu only once it has loaded in the browser.
  await clerk.loaded({ page });

  // A signed-in user lands on the map. On a phone its account screen replaces the menu (§6.1).
  if (isNarrow(page)) {
    await page.getByRole('button', { name: en.workspace.account.open }).click();
    const screen = page.getByRole('region', { name: en.workspace.account.label });
    // The screen also has "Manage account", where the email address is changed (FR-AUTH-008).
    await expect(screen.getByRole('button', { name: en.workspace.account.manage })).toBeVisible();
    await screen.getByRole('button', { name: en.workspace.account.signOut }).click();
    await page.getByRole('button', { name: en.workspace.account.open }).click();
    await expect(signInButton(page)).toBeVisible();
    return;
  }

  // The server renders the signed-in header, so the session reached the proxy too.
  await expect(signInButton(page)).toBeHidden();
  // The account menu opens from the bottom of the left panel (§6.1).
  await openLeftPanel(page);
  const userButton = page.getByRole('button', { name: en.workspace.account.menu });
  await expect(userButton).toBeVisible();

  await userButton.click();
  // The menu also has "Manage account", where the email address is changed (FR-AUTH-008).
  await expect(page.getByRole('button', { name: /manage account/i })).toBeVisible();
  await page.keyboard.press('Escape');
  // The account at the bottom of the left panel has its own button to sign out.
  await page.getByRole('button', { name: en.workspace.account.signOut }).click();

  // A guest has one over the map and one in the open left panel.
  await expect(signInButton(page).first()).toBeVisible();
  await page.reload();
  await expect(signInButton(page)).toBeVisible();
});
