import { randomUUID } from 'node:crypto';
import { createClerkClient } from '@clerk/backend';
import { clerkKeys } from './clerk-env';

type ClerkClient = ReturnType<typeof createClerkClient>;

export interface ClerkTestUser {
  id: string;
  emailAddress: string;
}

/**
 * Creates a user in the Clerk development instance. The address uses Clerk's `+clerk_test`
 * form, which never receives mail.
 */
export async function createClerkTestUser(clerk: ClerkClient): Promise<ClerkTestUser> {
  const id = randomUUID().replaceAll('-', '').slice(0, 12);
  const emailAddress = `e2e-${id}+clerk_test@example.com`;
  const user = await clerk.users.createUser({
    emailAddress: [emailAddress],
    // The Clerk instance requires a username; this one also fits FR-PROF-001.
    username: `e2e_${id}`,
    skipPasswordRequirement: true,
  });
  return { id: user.id, emailAddress };
}

const clerkClient = () => createClerkClient({ secretKey: clerkKeys().secretKey });

/**
 * A user of its own for a test that changes the profile, deletes the account or needs a user
 * without any data, so that it never meets the other tests.
 */
export async function createFreshUser(): Promise<ClerkTestUser> {
  return createClerkTestUser(clerkClient());
}

/** The address form of the users above, and nothing else in the instance. */
const testAddress = /^e2e-[0-9a-f]{12}\+clerk_test@example\.com$/;
/** Longer than any run of the suite, so that users of a run going on at the same time stay. */
const staleAfterMs = 2 * 60 * 60 * 1000;

/**
 * Deletes test users that runs left behind: a run that is cancelled never reaches its teardown,
 * and the Clerk development instance takes no more than 100 users.
 */
export async function deleteStaleTestUsers(clerk: ClerkClient): Promise<void> {
  const { data } = await clerk.users.getUserList({ query: 'e2e-', limit: 500 });
  const now = Date.now();
  const stale = data.filter(
    (user) =>
      user.emailAddresses.some((email) => testAddress.test(email.emailAddress)) &&
      now - user.createdAt > staleAfterMs,
  );
  for (const user of stale) await deleteClerkUser(user.id, clerk);
}

/** Deletes a user; one the test deleted already is fine. */
export async function deleteClerkUser(userId: string, clerk: ClerkClient = clerkClient()) {
  try {
    await clerk.users.deleteUser(userId);
  } catch (error) {
    const status = (error as { status?: number }).status;
    if (status !== 404) throw error;
  }
}
