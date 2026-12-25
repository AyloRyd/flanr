import { createRoute, type OpenAPIHono } from '@hono/zod-openapi';
import { latestToday, statsPeriodOf, statsQuerySchema, userStatsSchema } from '@flanr/shared';
import type { AuthEnv } from './auth.ts';
import { bearerSecurity, commonErrors, json } from './route-helpers.ts';
import type { StatsStore } from './stats.ts';
import { contentErrors, findPublicOwner, userParams } from './user-content-routes.ts';
import type { ProfileStore } from './users.ts';

const periodDescription =
  'Without `from` and `to` for all time, which counts undated visits and lived-in cities too (FR-STAT-001). A visit counts in a period when its whole date lies in it (FR-STAT-007).';

const ownStatsRoute = createRoute({
  method: 'get',
  path: '/v1/me/stats',
  summary: 'The statistics of the signed-in user for a period (FR-STAT-001…004, FR-STAT-007)',
  description: periodDescription,
  security: bearerSecurity,
  request: { query: statsQuerySchema },
  responses: {
    200: { description: 'The statistics', ...json(userStatsSchema) },
    ...commonErrors,
  },
});

const userStatsRoute = createRoute({
  method: 'get',
  path: '/v1/users/{username}/stats',
  summary: 'The statistics of a user with a public profile for a period (FR-PROF-004)',
  description: `Part of the travel record, which a private profile hides (FR-PRIV-001). ${periodDescription}`,
  request: { params: userParams, query: statsQuerySchema },
  responses: {
    200: { description: 'The statistics', ...json(userStatsSchema) },
    ...contentErrors,
  },
});

export interface StatsStores {
  stats: StatsStore;
  profiles: ProfileStore;
}

/** The statistics of the signed-in user, and of others as far as their profile shows them. */
export function registerStatsRoutes(
  app: OpenAPIHono<AuthEnv>,
  { stats, profiles }: StatsStores,
  now: () => Date,
): void {
  // The calendar may start today wherever the user is, as a visit's date may (latestToday).
  const today = () => latestToday(now());

  app.openapi(ownStatsRoute, async (c) => {
    const period = statsPeriodOf(c.req.valid('query'));
    return c.json(await stats.stats(c.get('user').id, period, today()), 200);
  });

  app.openapi(userStatsRoute, async (c) => {
    const found = await findPublicOwner(c, profiles, c.req.valid('param').username);
    if ('response' in found) return found.response as never;
    const period = statsPeriodOf(c.req.valid('query'));
    return c.json(await stats.stats(found.owner.id, period, today()), 200);
  });
}
