import { auth } from '@clerk/nextjs/server';
import type { CurrentUser, PublicProfile, UserStatistics } from '@flanr/shared';
import { cache } from 'react';
import { serverApi } from '@/lib/api';
import type { StatisticsPeriod } from '@/lib/statistics-period';

/** The signed-in user, or null for a guest. Read once per request. */
export const loadViewer = cache(async (): Promise<CurrentUser | null> => {
  const { userId } = await auth();
  if (!userId) return null;
  const { data, response } = await serverApi().GET('/v1/me');
  if (!data) throw new Error(`The signed-in user could not be loaded: ${response.status}`);
  return data;
});

/** The profile as everyone sees it, or null if no user has the username. Read once per request. */
export const loadProfile = cache(async (username: string): Promise<PublicProfile | null> => {
  const { data, response } = await serverApi().GET('/v1/users/{username}', {
    params: { path: { username } },
  });
  if (response.status === 404 || response.status === 400) return null;
  if (!data) throw new Error(`The profile of ${username} could not be loaded: ${response.status}`);
  return data;
});

/** Whether the profile is the signed-in user's own; usernames match in any letter case. */
export function isOwnProfile(viewer: CurrentUser | null, profile: PublicProfile): boolean {
  return viewer?.username.toLowerCase() === profile.username.toLowerCase();
}

/**
 * The statistics of a profile for a period (FR-STAT-007), or 'private' when the viewer may not
 * see them (FR-PRIV-001). The owner reads their own through the routes for the signed-in user.
 */
export async function loadStatistics(
  username: string,
  period: StatisticsPeriod,
  own: boolean,
): Promise<UserStatistics | 'private'> {
  const api = serverApi();
  const { data, response } = own
    ? await api.GET('/v1/me/statistics', { params: { query: period } })
    : await api.GET('/v1/users/{username}/statistics', {
        params: { path: { username }, query: period },
      });
  if (response.status === 403) return 'private';
  if (!data)
    throw new Error(`The statistics of ${username} could not be loaded: ${response.status}`);
  return data;
}
