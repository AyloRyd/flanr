import { clerk, setupClerkTestingToken } from '@clerk/testing/playwright';
import en from '../messages/en.json' with { type: 'json' };
import { e2eCities } from './database';
import { signInTestUser } from './users';
import { expect, expectSignInForm, isNarrow, openLeftPanel, test } from './test';

const signInButton = (page: import('@playwright/test').Page) =>
  page.getByRole('button', { name: en.auth.signIn });

test('a guest sees the sign-in button and reaches the sign-in form (FR-AUTH-001)', async ({
  page,
}) => {
  await setupClerkTestingToken({ page });
  // A city page: the landing page has the form itself and no button.
  await page.goto(`/cities/${e2eCities.cologne}`);
  // The button only works once Clerk has loaded in the browser.
  await clerk.loaded({ page });

  await signInButton(page).click();

  await expectSignInForm(page);
});

test('the landing page holds the sign-in form, which also signs up, and no sign-in button (FR-AUTH-002, §6.1)', async ({
  page,
}) => {
  await setupClerkTestingToken({ page });
  await page.goto('/');

  await expectSignInForm(page);
  await expect(signInButton(page)).toBeHidden();
  // One form signs in or up: an unknown email address goes on to creating the account.
  await expect(page.getByRole('heading', { name: /continue to/i })).toBeVisible();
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
    // Signing out leads to the landing page with its sign-in form.
    await expectSignInForm(page);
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

  // Signing out leads to the landing page with its sign-in form.
  await expectSignInForm(page);
  // On the map a guest signs in from the left panel only (§6.1).
  await page.goto('/map');
  await openLeftPanel(page);
  await expect(
    page.getByRole('button', { name: new RegExp(`^${en.workspace.signIn}`) }),
  ).toBeVisible();
});
