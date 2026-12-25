import { serve } from '@hono/node-server';
import { createAccountStore } from './accounts.ts';
import { createCityStore } from './cities.ts';
import { createApp } from './app.ts';
import { createCitySearch, createGeography } from './city-search.ts';
import { getCityTile } from './city-tiles.ts';
import { cacheTiles } from './tile-cache.ts';
import {
  createClerkAccountRemover,
  createClerkTokenVerifier,
  createClerkWebhookReader,
} from './clerk.ts';
import { createSql, createTileSql, isDatabaseReachable } from './db.ts';
import { createDefaultListStore } from './default-lists.ts';
import { loadEnv } from './env.ts';
import { createListStore } from './lists.ts';
import { createLivedCityStore } from './lived-cities.ts';
import { createRatingStore } from './ratings.ts';
import { createVisitStore } from './visits.ts';
import {
  createProfileStore,
  deleteUserByAuthProviderId,
  ensureUser,
  syncUserFromClerk,
} from './users.ts';

const env = loadEnv();
const sql = createSql(env.DATABASE_URL);
const tileSql = createTileSql(env.DATABASE_URL);
const app = createApp({
  checkDatabase: () => isDatabaseReachable(sql),
  getCityTile: cacheTiles((params) => getCityTile(tileSql, params), {
    maxBytes: 64 * 1024 * 1024,
    // As long as browsers may keep a tile (Cache-Control in app.ts).
    maxAgeMs: 60 * 60 * 1000,
  }),
  searchCities: createCitySearch(sql),
  cities: createCityStore(sql),
  geography: createGeography(sql),
  corsOrigins: env.CORS_ORIGINS,
  verifyToken: createClerkTokenVerifier(env.CLERK_SECRET_KEY),
  resolveUser: (authProviderId) => ensureUser(sql, authProviderId),
  readWebhook: createClerkWebhookReader(env.CLERK_WEBHOOK_SIGNING_SECRET),
  applyUserEvent: (event) =>
    event.type === 'upsert'
      ? syncUserFromClerk(sql, event.profile)
      : deleteUserByAuthProviderId(sql, event.authProviderId),
  visits: createVisitStore(sql),
  livedCities: createLivedCityStore(sql),
  defaultLists: createDefaultListStore(sql),
  ratings: createRatingStore(sql),
  lists: createListStore(sql),
  profiles: createProfileStore(sql),
  accounts: createAccountStore(sql, createClerkAccountRemover(env.CLERK_SECRET_KEY)),
  writeRateLimit: { limit: env.WRITE_RATE_LIMIT, windowMs: 60_000 },
});

if (!env.CLERK_SECRET_KEY) {
  console.warn(
    'CLERK_SECRET_KEY is not set: every request that needs a signed-in user gets a 401.',
  );
}

serve({ fetch: app.fetch, port: env.API_PORT }, (info) => {
  console.log(`API listening on http://localhost:${info.port}`);
});
