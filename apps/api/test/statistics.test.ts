import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createSql } from '../src/db.ts';
import { syncUserFromClerk } from '../src/users.ts';
import { createTestApi, insertCity, resetData } from './api.ts';
import { testDatabaseUrl } from './database.ts';

const sql = createSql(testDatabaseUrl);
const [cologne, bonn, aachen] = [1, 2, 3];

const { clientFor } = createTestApi(sql);
const ada = clientFor('ada-token');
const bob = clientFor('bob-token');
const guest = clientFor(null);

async function logVisit(cityId: number, date: string | null) {
  const { response } = await ada.POST('/v1/visits', {
    body: { cityId, date, beforeRegistration: date === null },
  });
  expect(response.status).toBe(201);
}

/**
 * Ada registered on 1 March 2026 and lives in Aachen; the tests run on 12 November 2026. She was
 * in Köln twice on undated visits and once in May, and in Bonn in July 2026.
 */
beforeEach(async () => {
  await resetData(sql);
  for (const [id, name] of [
    [cologne, 'Köln'],
    [bonn, 'Bonn'],
    [aachen, 'Aachen'],
  ] as const) {
    await insertCity(sql, id, name);
  }
  for (const name of ['ada', 'bob']) {
    await syncUserFromClerk(sql, {
      authProviderId: `clerk_${name}`,
      username: name,
      displayName: name,
      avatarUrl: null,
    });
  }
  await sql`UPDATE users SET registered_at = '2026-03-01T10:00:00Z' WHERE username = 'ada'`;
  await logVisit(cologne, null);
  await logVisit(cologne, null);
  await logVisit(cologne, '2026-05-10');
  await logVisit(bonn, '2026-07');
  await ada.PUT('/v1/lived-cities/{cityId}', {
    params: { path: { cityId: aachen } },
    body: { isCurrent: true },
  });
});
afterAll(async () => {
  await sql.end();
});

describe('GET /v1/me/statistics (FR-STAT-001…003, FR-STAT-007)', () => {
  it('counts all visits and the lived-in city in all time', async () => {
    const { data } = await ada.GET('/v1/me/statistics');

    expect(data?.period).toEqual({ from: null, to: '2026-11-13', allTime: true });
    expect(data?.summary).toEqual({
      cities: 3,
      countries: 1,
      visits: 4,
      travelDays: 1,
      livedInCities: 1,
    });
    expect(data?.countries).toEqual([
      {
        code: 'DE',
        name: 'Germany',
        cities: 3,
        visits: 4,
        regions: [{ name: null, cities: 3, visits: 4 }],
      },
    ]);
    expect(data?.cities.map((city) => [city.name, city.visits, city.livedIn])).toEqual([
      ['Köln', 3, false],
      ['Bonn', 1, false],
      ['Aachen', 0, true],
    ]);
    // The calendar starts after the visit to Bonn in July, which has no day.
    expect(data?.calendar).toEqual({
      from: '2026-08-01',
      to: '2026-11-13',
      days: [],
      visitsBefore: 4,
    });
  });

  it('counts only the visits whose whole date lies in a chosen period', async () => {
    const { data } = await ada.GET('/v1/me/statistics', {
      params: { query: { from: '2026-05-01', to: '2026-07-15' } },
    });

    expect(data?.summary).toEqual({
      cities: 1,
      countries: 1,
      visits: 1,
      travelDays: 1,
      livedInCities: null,
    });
    expect(data?.notCounted).toBe(1);
    expect(data?.calendar.days).toEqual([]);
  });

  it('places the visits with a day on the calendar of a period with exact dates', async () => {
    const { data } = await ada.GET('/v1/me/statistics', {
      params: { query: { from: '2026-05-01', to: '2026-05-31' } },
    });

    expect(data?.calendar).toEqual({
      from: '2026-05-01',
      to: '2026-05-31',
      days: [{ date: '2026-05-10', cityIds: [cologne] }],
      visitsBefore: 0,
    });
  });

  it('refuses a period that ends before it starts', async () => {
    const { response } = await ada.GET('/v1/me/statistics', {
      params: { query: { from: '2026-05-01', to: '2026-04-01' } },
    });

    expect(response.status).toBe(400);
  });

  it('has only the data of the signed-in user (NFR-SEC-003)', async () => {
    const { data } = await bob.GET('/v1/me/statistics');

    expect(data?.summary).toEqual({
      cities: 0,
      countries: 0,
      visits: 0,
      travelDays: 0,
      livedInCities: 0,
    });
  });

  it('needs a signed-in user', async () => {
    const { response } = await guest.GET('/v1/me/statistics');

    expect(response.status).toBe(401);
  });
});

describe('GET /v1/users/{username}/statistics (FR-STAT-007, FR-PRIV-001)', () => {
  it('shows the statistics of a public profile to guests', async () => {
    const { data } = await guest.GET('/v1/users/{username}/statistics', {
      params: { path: { username: 'ADA' }, query: { from: '2026-01-01' } },
    });

    expect(data?.summary).toMatchObject({ cities: 2, visits: 2 });
  });

  it('does not show the statistics of a private profile to others', async () => {
    await ada.PATCH('/v1/me', { body: { profileVisibility: 'private' } });

    const { response } = await bob.GET('/v1/users/{username}/statistics', {
      params: { path: { username: 'ada' } },
    });

    expect(response.status).toBe(403);
  });

  it('answers 404 for an unknown user', async () => {
    const { response } = await guest.GET('/v1/users/{username}/statistics', {
      params: { path: { username: 'nobody' } },
    });

    expect(response.status).toBe(404);
  });
});
