import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { createSql } from '../src/db.ts';
import { syncUserFromClerk } from '../src/users.ts';
import { createTestApi, insertCity, resetData } from './api.ts';
import { testDatabaseUrl } from './database.ts';

const sql = createSql(testDatabaseUrl);
const [cologne, bonn, paris] = [1, 2, 3];

const { clientFor } = createTestApi(sql);
const ada = clientFor('ada-token');
const guest = clientFor(null);

type Period = { from?: string; to?: string };
const ownStats = (query: Period = {}, client = ada) =>
  client.GET('/v1/me/stats', { params: { query } });
const statsOf = (username: string, query: Period = {}) =>
  guest.GET('/v1/users/{username}/stats', { params: { path: { username }, query } });

async function logVisit(cityId: number, date: string | null) {
  const { response } = await ada.POST('/v1/visits', {
    body: { cityId, date, beforeRegistration: date === null },
  });
  expect(response.status).toBe(201);
}

/**
 * Ada registered on 1 March 2026. She visited Köln twice before without dates and once on
 * 10 May 2026, rated it 8, lived in Bonn and visited it that day too, and was in Paris in July
 * 2026. The tests run on 12 November 2026.
 */
beforeEach(async () => {
  await resetData(sql);
  await sql`INSERT INTO countries (code, name_local, name_en) VALUES ('FR', 'France', 'France')`;
  await insertCity(sql, cologne, 'Köln');
  await insertCity(sql, bonn, 'Bonn');
  await insertCity(sql, paris, 'Paris');
  await sql`UPDATE cities SET country_code = 'FR' WHERE id = ${paris}`;
  await syncUserFromClerk(sql, {
    authProviderId: 'clerk_ada',
    username: 'ada',
    displayName: 'Ada',
    avatarUrl: null,
  });
  await sql`UPDATE users SET registered_at = '2026-03-01T10:00:00Z' WHERE username = 'ada'`;

  await logVisit(cologne, null);
  await logVisit(cologne, null);
  await logVisit(cologne, '2026-05-10');
  await logVisit(bonn, '2026-05-10');
  await logVisit(paris, '2026-07');
  await ada.PUT('/v1/cities/{cityId}/rating', {
    params: { path: { cityId: cologne } },
    body: { subjective: 8 },
  });
  await ada.PUT('/v1/lived-cities/{cityId}', {
    params: { path: { cityId: bonn } },
    body: { isCurrent: false },
  });
});
afterAll(async () => {
  await sql.end();
});

describe('GET /v1/me/stats (FR-STAT-001…004, FR-STAT-007)', () => {
  it('counts every visit, city and country for all time, lived-in cities too (FR-STAT-001)', async () => {
    const { data } = await ownStats();

    expect(data?.period).toEqual({ from: null, to: null });
    expect(data?.totals).toEqual({
      visits: 5,
      cities: 3,
      countries: 2,
      regions: 0,
      travelDays: 1,
      livedIn: 1,
      newCities: null,
      newCountries: null,
    });
    expect(data?.history).toEqual({
      months: [
        { month: '2026-05', visits: 2 },
        { month: '2026-07', visits: 1 },
      ],
      years: [],
      undated: 2,
    });
  });

  it('gives the cities with the rating, the most visited first', async () => {
    const { data } = await ownStats();

    expect(
      data?.cities.map(({ name, visits, livedIn, rating }) => ({ name, visits, livedIn, rating })),
    ).toEqual([
      { name: 'Köln', visits: 3, livedIn: false, rating: 8 },
      { name: 'Bonn', visits: 1, livedIn: true, rating: null },
      { name: 'Paris', visits: 1, livedIn: false, rating: null },
    ]);
    expect(data?.countries).toEqual([
      { code: 'DE', name: 'Germany', cities: 2, visits: 4, isNew: false },
      { code: 'FR', name: 'France', cities: 1, visits: 1, isNew: false },
    ]);
  });

  it('counts only the visits whose whole date lies in the period (BR-012, BR-016)', async () => {
    const { data } = await ownStats({ from: '2026-05-01', to: '2026-05-31' });

    expect(data?.totals).toMatchObject({ visits: 2, cities: 2, countries: 1, livedIn: 0 });
    // Köln has undated visits and Ada lived in Bonn, so neither is new in May.
    expect(data?.totals.newCities).toBe(0);
    expect(data?.days).toEqual([{ date: '2026-05-10', cityIds: [cologne, bonn] }]);
  });

  it('reports what may lie in the period but cannot be counted in it', async () => {
    const firstHalfOfJuly = await ownStats({ from: '2026-07-01', to: '2026-07-15' });
    const year2026 = await ownStats({ from: '2026-01-01', to: '2026-12-31' });

    expect(firstHalfOfJuly.data?.totals.visits).toBe(0);
    expect(firstHalfOfJuly.data?.unplaced).toEqual({ undated: 0, imprecise: 1 });
    // The undated visits lie before the registration on 1 March, which may be in 2026.
    expect(year2026.data?.unplaced).toEqual({ undated: 2, imprecise: 0 });
    expect(year2026.data?.totals.newCities).toBe(1);
    expect(year2026.data?.totals.newCountries).toBe(1);
  });

  it('starts the calendar after the latest visit with only a month (FR-STAT-003)', async () => {
    const { data } = await ownStats();

    expect(data?.calendarFrom).toBe('2026-08-01');
  });

  it('takes both ends of a period, or neither', async () => {
    const half = await ownStats({ from: '2026-05-01' });
    const reversed = await ownStats({ from: '2026-06-01', to: '2026-05-01' });
    const impossible = await ownStats({ from: '2026-02-30', to: '2026-03-31' });

    expect([half, reversed, impossible].map(({ response }) => response.status)).toEqual([
      400, 400, 400,
    ]);
  });

  it('needs a signed-in user', async () => {
    const { response } = await ownStats({}, guest);

    expect(response.status).toBe(401);
  });
});

describe('GET /v1/users/{username}/stats (FR-PROF-004, FR-PRIV-001)', () => {
  it('shows the statistics of a public profile to guests', async () => {
    const { data } = await statsOf('ada', { from: '2026-05-01', to: '2026-05-31' });

    expect(data?.totals).toMatchObject({ visits: 2, cities: 2 });
  });

  it('hides the statistics of a private profile from others, but not from its owner', async () => {
    await ada.PATCH('/v1/me', { body: { profileVisibility: 'private' } });

    const { response } = await statsOf('ada');
    const own = await ownStats();

    expect(response.status).toBe(403);
    expect(own.data?.totals.visits).toBe(5);
  });

  it('answers 404 for a username nobody has', async () => {
    const { response } = await statsOf('nobody');

    expect(response.status).toBe(404);
  });
});
