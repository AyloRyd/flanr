import { createRoute, z, type OpenAPIHono } from '@hono/zod-openapi';
import {
  buildStatistics,
  latestToday,
  statisticsQuerySchema,
  userStatisticsSchema,
  type StatisticsQuery,
} from '@flanr/shared';
import type { AuthEnv } from './auth.ts';
import { problem } from './problem.ts';
import { bearerSecurity, json, problemResponse } from './route-helpers.ts';
import type { StatisticsStore } from './statistics.ts';
import type { ProfileStore } from './users.ts';

const periodDescription =
  'The period runs from `from` to `to`, both days included. Without `from` it starts at the beginning, without `to` it ends today; without both it is all time, the only period that counts lived-in cities. A visit counts only if its whole date lies in the period (FR-STAT-007).';

const ownStatisticsRoute = createRoute({
  method: 'get',
  path: '/v1/me/statistics',
  summary: 'The statistics of the signed-in user for a period (FR-STAT-001…003, FR-STAT-007)',
  description: periodDescription,
  security: bearerSecurity,
  request: { query: statisticsQuerySchema },
  responses: {
    200: { description: 'The statistics', ...json(userStatisticsSchema) },
    400: problemResponse('Invalid request'),
    401: problemResponse('No valid session token'),
  },
});

const userStatisticsRoute = createRoute({
  method: 'get',
  path: '/v1/users/{username}/statistics',
  summary:
    'The statistics of a user with a public profile for a period (FR-STAT-001…003, FR-STAT-007)',
  description: `${periodDescription} The statistics follow from the visits, so a private profile does not show them (FR-PRIV-001).`,
  request: {
    params: z.object({ username: z.string().min(1).max(100) }),
    query: statisticsQuerySchema,
  },
  responses: {
    200: { description: 'The statistics', ...json(userStatisticsSchema) },
    400: problemResponse('Invalid request'),
    403: problemResponse('The profile is private (FR-PRIV-001)'),
    404: problemResponse('No user has this username'),
  },
});

export function registerStatisticsRoutes(
  app: OpenAPIHono<AuthEnv>,
  { statistics, profiles }: { statistics: StatisticsStore; profiles: ProfileStore },
  now: () => Date,
): void {
  async function statisticsOf(userId: number, period: StatisticsQuery) {
    const sources = await statistics.sources(userId);
    // Today wherever the user is, as a visit's date may be (latestToday).
    return buildStatistics({ ...sources, today: latestToday(now()), period });
  }

  app.openapi(ownStatisticsRoute, async (c) => {
    return c.json(await statisticsOf(c.get('user').id, c.req.valid('query')), 200);
  });

  app.openapi(userStatisticsRoute, async (c) => {
    const owner = await profiles.findContentOwner(c.req.valid('param').username);
    if (!owner) return problem(c, 404, 'User not found') as never;
    if (owner.profileVisibility === 'private') {
      return problem(c, 403, 'Profile is private') as never;
    }
    return c.json(await statisticsOf(owner.id, c.req.valid('query')), 200);
  });
}
