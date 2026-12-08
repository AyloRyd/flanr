import { createRoute, type OpenAPIHono, type z } from '@hono/zod-openapi';
import {
  paginationQuerySchema,
  plannedCityPageSchema,
  plannedCitySchema,
  toPage,
  userMapSchema,
  visitedCityPageSchema,
  wishlistCityPageSchema,
  wishlistCitySchema,
  type PlannedCity,
} from '@flanr/shared';
import type { AuthEnv } from './auth.ts';
import type { CityListOptions, DefaultListStore } from './default-lists.ts';
import { problem } from './problem.ts';
import {
  bearerSecurity,
  cityParams,
  commonErrors,
  idFromCursor,
  invalidCursor,
  json,
  problemResponse,
} from './route-helpers.ts';

const listVisitedRoute = createRoute({
  method: 'get',
  path: '/v1/visited-cities',
  summary: 'The Visited list of the signed-in user (FR-LIST-001)',
  description: 'Cities the user has a visit to or has marked as lived-in (BR-004).',
  security: bearerSecurity,
  request: { query: paginationQuerySchema },
  responses: {
    200: { description: 'One page of visited cities', ...json(visitedCityPageSchema) },
    ...commonErrors,
  },
});

/** What tells the Planned list and the Wishlist apart in their routes. */
interface UnvisitedListInfo {
  path: string;
  /** As the routes' summaries name it, for example "Planned list". */
  name: string;
  requirement: string;
  itemSchema: z.ZodType;
  pageSchema: z.ZodType;
}

/**
 * The routes of a default list that the user fills, the Planned list or the Wishlist: list it,
 * add a city to it and remove one (FR-LIST-002, FR-LIST-011).
 */
function unvisitedListRoutes({
  path,
  name,
  requirement,
  itemSchema,
  pageSchema,
}: UnvisitedListInfo) {
  return {
    list: createRoute({
      method: 'get',
      path,
      summary: `The ${name} of the signed-in user (${requirement})`,
      security: bearerSecurity,
      request: { query: paginationQuerySchema },
      responses: {
        200: { description: `One page of the ${name}`, ...json(pageSchema) },
        ...commonErrors,
      },
    }),
    add: createRoute({
      method: 'put',
      path: `${path}/{cityId}`,
      summary: `Add a city to the ${name} (${requirement})`,
      description:
        'A city of the other list that the user fills, the Planned list or the Wishlist, moves here (BR-004).',
      security: bearerSecurity,
      request: { params: cityParams },
      responses: {
        200: { description: `The city in the ${name}`, ...json(itemSchema) },
        ...commonErrors,
        404: problemResponse('City not found'),
        409: problemResponse('The city is already visited (BR-004)'),
      },
    }),
    remove: createRoute({
      method: 'delete',
      path: `${path}/{cityId}`,
      summary: `Remove a city from the ${name} (${requirement})`,
      security: bearerSecurity,
      request: { params: cityParams },
      responses: {
        204: { description: 'Removed' },
        ...commonErrors,
        404: problemResponse(`Not in the ${name} of the user`),
      },
    }),
  };
}

const plannedInfo: UnvisitedListInfo = {
  path: '/v1/planned-cities',
  name: 'Planned list',
  requirement: 'FR-LIST-002',
  itemSchema: plannedCitySchema,
  pageSchema: plannedCityPageSchema,
};

const wishlistInfo: UnvisitedListInfo = {
  path: '/v1/wishlist-cities',
  name: 'Wishlist',
  requirement: 'FR-LIST-011',
  itemSchema: wishlistCitySchema,
  pageSchema: wishlistCityPageSchema,
};

const mapRoute = createRoute({
  method: 'get',
  path: '/v1/map-cities',
  summary: 'The cities of the personal map of the signed-in user (FR-MAP-005, FR-MAP-006)',
  description:
    'The Visited list, the Planned list and the Wishlist at once, with what the map modes need of every city. Not paginated.',
  security: bearerSecurity,
  responses: {
    200: { description: 'The cities of the map', ...json(userMapSchema) },
    401: problemResponse('No valid session token'),
  },
});

/** Paths that need a signed-in user; the app puts requireAuth in front of them. */
export const defaultListPaths = [
  '/v1/map-cities',
  '/v1/visited-cities',
  plannedInfo.path,
  `${plannedInfo.path}/*`,
  wishlistInfo.path,
  `${wishlistInfo.path}/*`,
];

export function registerDefaultListRoutes(
  app: OpenAPIHono<AuthEnv>,
  lists: DefaultListStore,
): void {
  app.openapi(listVisitedRoute, async (c) => {
    const { limit, cursor } = c.req.valid('query');
    const afterCityId = idFromCursor(cursor);
    if (afterCityId === null) return invalidCursor(c) as never;

    // One row more than the page size shows whether another page exists.
    const rows = await lists.listVisited(c.get('user').id, { afterCityId, limit: limit + 1 });
    return c.json(
      toPage(rows, limit, (city) => String(city.cityId)),
      200,
    );
  });

  app.openapi(mapRoute, async (c) => c.json(await lists.map(c.get('user').id), 200));

  registerUnvisitedList(app, lists, plannedInfo, {
    list: (userId, options) => lists.listPlanned(userId, options),
    add: (userId, cityId) => lists.plan(userId, cityId),
    remove: (userId, cityId) => lists.unplan(userId, cityId),
  });
  registerUnvisitedList(app, lists, wishlistInfo, {
    list: (userId, options) => lists.listWishlist(userId, options),
    add: (userId, cityId) => lists.addToWishlist(userId, cityId),
    remove: (userId, cityId) => lists.removeFromWishlist(userId, cityId),
  });
}

/** A city of the Planned list or the Wishlist, which hold the same. */
type ListedCity = PlannedCity;

/** How the routes of one list that the user fills read and change it. */
interface UnvisitedListAccess {
  list(userId: number, options: CityListOptions): Promise<ListedCity[]>;
  /** Null if the city is already visited (BR-004). */
  add(userId: number, cityId: number): Promise<ListedCity | null>;
  remove(userId: number, cityId: number): Promise<boolean>;
}

function registerUnvisitedList(
  app: OpenAPIHono<AuthEnv>,
  lists: DefaultListStore,
  info: UnvisitedListInfo,
  access: UnvisitedListAccess,
): void {
  const routes = unvisitedListRoutes(info);

  app.openapi(routes.list, async (c) => {
    const { limit, cursor } = c.req.valid('query');
    const afterCityId = idFromCursor(cursor);
    if (afterCityId === null) return invalidCursor(c) as never;

    const rows = await access.list(c.get('user').id, { afterCityId, limit: limit + 1 });
    return c.json(
      toPage(rows, limit, (city) => String(city.cityId)),
      200,
    );
  });

  app.openapi(routes.add, async (c) => {
    const { cityId } = c.req.valid('param');
    if (!(await lists.cityExists(cityId))) return problem(c, 404, 'City not found') as never;

    const added = await access.add(c.get('user').id, cityId);
    if (!added) {
      return problem(
        c,
        409,
        'City already visited',
        `A visited city cannot be added to the ${info.name}.`,
      ) as never;
    }
    return c.json(added, 200);
  });

  app.openapi(routes.remove, async (c) => {
    const removed = await access.remove(c.get('user').id, c.req.valid('param').cityId);
    if (!removed) return problem(c, 404, `Not in the ${info.name} of the user`) as never;
    return c.body(null, 204);
  });
}
