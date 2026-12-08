import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createSql } from '../src/db.ts';
import { createTestApi, insertCity, registerUser, resetData } from './api.ts';
import { testDatabaseUrl } from './database.ts';

const sql = createSql(testDatabaseUrl);
const wuppertal = 1;
const aachen = 2;

const { clientFor } = createTestApi(sql);
const ada = clientFor('ada-token');
const bob = clientFor('bob-token');

const city = (cityId: number) => ({ params: { path: { cityId } } });
const wish = (cityId: number, client = ada) =>
  client.PUT('/v1/wishlist-cities/{cityId}', city(cityId));
const unwish = (cityId: number, client = ada) =>
  client.DELETE('/v1/wishlist-cities/{cityId}', city(cityId));
const plan = (cityId: number, client = ada) =>
  client.PUT('/v1/planned-cities/{cityId}', city(cityId));
const logVisit = (cityId: number, client = ada) =>
  client.POST('/v1/visits', { body: { cityId, date: '2026-05-10' } });
const markLived = (cityId: number) =>
  ada.PUT('/v1/lived-cities/{cityId}', { ...city(cityId), body: { isCurrent: true } });

const wishlistIds = async (client = ada) =>
  (await client.GET('/v1/wishlist-cities')).data?.items.map((entry) => entry.cityId);
const plannedIds = async (client = ada) =>
  (await client.GET('/v1/planned-cities')).data?.items.map((entry) => entry.cityId);
const visitedIds = async (client = ada) =>
  (await client.GET('/v1/visited-cities')).data?.items.map((entry) => entry.cityId);

beforeEach(async () => {
  await resetData(sql);
  await insertCity(sql, wuppertal, 'Wuppertal');
  await insertCity(sql, aachen, 'Aachen');
  await registerUser(sql, 'ada', '2026-03-01T10:00:00Z');
  await registerUser(sql, 'bob', '2026-01-01T10:00:00Z');
});
afterAll(async () => {
  await sql.end();
});

describe('The Wishlist (FR-LIST-001, FR-LIST-011)', () => {
  it('is empty for a new user', async () => {
    expect(await wishlistIds()).toEqual([]);
  });

  it('needs a signed-in user (NFR-SEC-003)', async () => {
    const guest = clientFor(null);

    expect((await guest.GET('/v1/wishlist-cities')).response.status).toBe(401);
    expect((await wish(wuppertal, guest)).response.status).toBe(401);
    expect((await unwish(wuppertal, guest)).response.status).toBe(401);
  });
});

describe('PUT /v1/wishlist-cities/{cityId} (FR-LIST-011)', () => {
  it('adds a city the user has not visited', async () => {
    const { data, response } = await wish(wuppertal);

    expect(response.status).toBe(200);
    expect(data).toEqual({ cityId: wuppertal, addedAt: expect.any(String) });
    expect(await wishlistIds()).toEqual([wuppertal]);
  });

  it('keeps a city as it is when it is added again', async () => {
    const first = await wish(wuppertal);

    const second = await wish(wuppertal);

    expect(second.data).toEqual(first.data);
    expect(await wishlistIds()).toEqual([wuppertal]);
  });

  it('rejects a city the user has visited (BR-004)', async () => {
    await logVisit(wuppertal);

    const { response } = await wish(wuppertal);

    expect(response.status).toBe(409);
    expect(await wishlistIds()).toEqual([]);
  });

  it('rejects a lived-in city without visits (BR-004, BR-016)', async () => {
    await markLived(wuppertal);

    expect((await wish(wuppertal)).response.status).toBe(409);
  });

  it('allows a city that only another user has visited (NFR-SEC-003)', async () => {
    await logVisit(wuppertal, bob);

    expect((await wish(wuppertal)).response.status).toBe(200);
  });

  it('answers 404 for a city that does not exist', async () => {
    expect((await wish(999)).response.status).toBe(404);
  });
});

describe('Planned list and Wishlist exchange a city in one action (BR-004, FR-LIST-011)', () => {
  it('moves a planned city to the Wishlist', async () => {
    await plan(wuppertal);
    await plan(aachen);

    await wish(wuppertal);

    expect(await wishlistIds()).toEqual([wuppertal]);
    expect(await plannedIds()).toEqual([aachen]);
  });

  it('moves a city of the Wishlist to the Planned list', async () => {
    await wish(wuppertal);
    await wish(aachen);

    await plan(wuppertal);

    expect(await plannedIds()).toEqual([wuppertal]);
    expect(await wishlistIds()).toEqual([aachen]);
  });

  it('moves only the city of the user (NFR-SEC-003)', async () => {
    await plan(wuppertal, bob);

    await wish(wuppertal);

    expect(await plannedIds(bob)).toEqual([wuppertal]);
  });

  it('never leaves a city in both lists when both are saved together', async () => {
    await Promise.all([plan(wuppertal), wish(wuppertal)]);

    const lists = [...((await plannedIds()) ?? []), ...((await wishlistIds()) ?? [])];
    expect(lists).toEqual([wuppertal]);
  });
});

describe('Becoming visited removes a city from the Wishlist (BR-004, FR-LIST-011)', () => {
  beforeEach(async () => {
    await wish(wuppertal);
    await wish(aachen);
  });

  it('when the user logs a visit', async () => {
    await logVisit(wuppertal);

    expect(await wishlistIds()).toEqual([aachen]);
    expect(await visitedIds()).toEqual([wuppertal]);
  });

  it('when the user sets the number of undated visits', async () => {
    await ada.PUT('/v1/cities/{cityId}/undated-visits', {
      ...city(wuppertal),
      body: { count: 2, beforeRegistration: true },
    });

    expect(await wishlistIds()).toEqual([aachen]);
  });

  it('when the user marks it as a lived-in city', async () => {
    await markLived(wuppertal);

    expect(await wishlistIds()).toEqual([aachen]);
  });

  it('only for the user who visited it (NFR-SEC-003)', async () => {
    await logVisit(wuppertal, bob);

    expect(await wishlistIds()).toEqual([wuppertal, aachen]);
  });

  it('never leaves a city in both lists when a visit and a wish are saved together', async () => {
    await unwish(wuppertal);

    await Promise.all([logVisit(wuppertal), wish(wuppertal)]);

    expect(await wishlistIds()).toEqual([aachen]);
    expect(await visitedIds()).toEqual([wuppertal]);
  });
});

describe('DELETE /v1/wishlist-cities/{cityId} (FR-LIST-011)', () => {
  it('removes the city from the list', async () => {
    await wish(wuppertal);

    const { response } = await unwish(wuppertal);

    expect(response.status).toBe(204);
    expect(await wishlistIds()).toEqual([]);
  });

  it('answers 404 for a city not in the list, and keeps the list of another user', async () => {
    await wish(wuppertal);

    const { response } = await unwish(wuppertal, bob);

    expect(response.status).toBe(404);
    expect(await wishlistIds()).toEqual([wuppertal]);
  });
});

describe('GET /v1/wishlist-cities', () => {
  it('is paginated (SRS 6.2)', async () => {
    await wish(wuppertal);
    await wish(aachen);

    const first = await ada.GET('/v1/wishlist-cities', { params: { query: { limit: 1 } } });
    const cursor = first.data?.nextCursor ?? undefined;
    const second = await ada.GET('/v1/wishlist-cities', {
      params: { query: { limit: 1, cursor } },
    });

    expect(first.data?.items.map((entry) => entry.cityId)).toEqual([wuppertal]);
    expect(second.data?.items.map((entry) => entry.cityId)).toEqual([aachen]);
    expect(second.data?.nextCursor).toBeNull();
  });
});

describe('The Wishlist elsewhere', () => {
  it('is on the map apart from the planned cities (FR-MAP-006)', async () => {
    await wish(wuppertal);
    await plan(aachen);

    const { data } = await ada.GET('/v1/map-cities');

    expect(data?.wishlist.map((entry) => entry.cityId)).toEqual([wuppertal]);
    expect(data?.planned.map((entry) => entry.cityId)).toEqual([aachen]);
  });

  it('is part of the user’s own data for a city (FR-CITY-004)', async () => {
    await wish(wuppertal);

    const { data } = await ada.GET('/v1/me/cities/{cityId}', city(wuppertal));

    expect(data).toMatchObject({ visited: false, planned: false, wishlist: true });
  });

  it('goes with the user when the account is deleted (FR-AUTH-009)', async () => {
    await wish(wuppertal);

    await sql`DELETE FROM users WHERE auth_provider_id = 'clerk_ada'`;

    expect(await sql`SELECT 1 FROM wishlist_cities`).toHaveLength(0);
  });
});
