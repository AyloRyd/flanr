import { auth } from '@clerk/nextjs/server';
import type { PublicProfile, UserStats } from '@flanr/shared';
import { cache } from 'react';
import { serverApi } from '@/lib/api';
import type { Period } from '@/lib/stats-period';

/** The public profile of a user, or null if no user has the username. Read once per request. */
export const loadProfile = cache(async (username: string): Promise<PublicProfile | null> => {
  const { data, response } = await serverApi().GET('/v1/users/{username}', {
    params: { path: { username } },
  });
  // A username that cannot exist is answered with 400.
  if (response.status === 404 || response.status === 400) return null;
  if (!data) throw new Error(`The profile of ${username} could not be loaded: ${response.status}`);
  return data;
});

/** Whether the signed-in user has this username, which is matched without letter case. */
async function isOwnUsername(username: string): Promise<boolean> {
  const { userId } = await auth();
  if (!userId) return false;
  const { data } = await serverApi().GET('/v1/me');
  return data?.username.toLowerCase() === username.toLowerCase();
}

/**
 * A user's statistics for a period (FR-STAT-007). The signed-in user's own come from their own
 * endpoint, so they see them on a private profile too; anyone else's are null when the profile
 * is private (FR-PRIV-001).
 */
export async function loadStats(username: string, period: Period): Promise<UserStats | null> {
  const api = serverApi();
  const query = period ? { from: period.from, to: period.to } : {};
  if (await isOwnUsername(username)) {
    const { data, response } = await api.GET('/v1/me/stats', { params: { query } });
    if (!data) throw new Error(`Own statistics could not be loaded: ${response.status}`);
    return data;
  }
  const { data, response } = await api.GET('/v1/users/{username}/stats', {
    params: { path: { username }, query },
  });
  if (response.status === 403) return null;
  if (!data)
    throw new Error(`The statistics of ${username} could not be loaded: ${response.status}`);
  return data;
}
