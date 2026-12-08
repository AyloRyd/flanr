'use server';

import type { CitySummary, CreateList, List } from '@flanr/shared';
import { revalidatePath } from 'next/cache';
import { serverApi } from '@/lib/api';
import { loadAllPages, loadCitySummaries } from '@/lib/city-summaries';

export type ListResult = { ok: true } | { ok: false; problem: 'failed' };

/** A change to a list shows in the left panel and on the city pages. */
function refresh(): void {
  revalidatePath('/', 'layout');
}

/** Creates a custom list of the signed-in user (FR-LIST-003). Public unless chosen otherwise. */
export async function createList(
  list: CreateList,
): Promise<{ ok: true; list: List } | { ok: false; problem: 'failed' }> {
  const { data } = await serverApi().POST('/v1/lists', { body: list });
  if (!data) return { ok: false, problem: 'failed' };
  refresh();
  return { ok: true, list: data };
}

/** Adds a city to the end of a list (FR-LIST-004). A city is in a list at most once. */
export async function addToList(
  listId: number,
  cityId: number,
): Promise<{ ok: true } | { ok: false; problem: 'already_in_list' | 'failed' }> {
  const { response } = await serverApi().POST('/v1/lists/{listId}/entries', {
    params: { path: { listId } },
    body: { cityId },
  });
  if (response.status === 409) return { ok: false, problem: 'already_in_list' };
  if (!response.ok) return { ok: false, problem: 'failed' };
  refresh();
  return { ok: true };
}

/** Removes a city from a list (FR-LIST-004). */
export async function removeFromList(listId: number, cityId: number): Promise<ListResult> {
  const { response } = await serverApi().DELETE('/v1/lists/{listId}/entries/{cityId}', {
    params: { path: { listId, cityId } },
  });
  if (!response.ok && response.status !== 404) return { ok: false, problem: 'failed' };
  refresh();
  return { ok: true };
}

/** All custom lists of the signed-in user, for adding a city to them. */
export async function loadMyLists(): Promise<List[]> {
  const api = serverApi();
  return loadAllPages(async (cursor) => {
    const { data, response } = await api.GET('/v1/lists', {
      params: { query: { limit: 100, ...(cursor ? { cursor } : {}) } },
    });
    if (!data) throw new Error(`Lists could not be loaded: ${response.status}`);
    return data;
  });
}

/** The cities of one of the signed-in user's custom lists in their order, for the left panel. */
export async function loadListCities(listId: number): Promise<CitySummary[]> {
  const api = serverApi();
  const entries = await loadAllPages(async (cursor) => {
    const { data, response } = await api.GET('/v1/lists/{listId}/entries', {
      params: { path: { listId }, query: { limit: 100, ...(cursor ? { cursor } : {}) } },
    });
    if (!data) throw new Error(`The list could not be loaded: ${response.status}`);
    return data;
  });
  const summaries = await loadCitySummaries(entries.map((entry) => entry.cityId));
  return entries.flatMap((entry) => summaries.get(entry.cityId) ?? []);
}
