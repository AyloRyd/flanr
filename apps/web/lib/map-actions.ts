'use server';

import type { CitySearchResult, CitySummary } from '@flanr/shared';
import { serverApi } from '@/lib/api';

/** The name, place and community rating of a city, for the preview on the map (FR-MAP-004). */
export async function loadCityPreview(cityId: number): Promise<CitySummary | null> {
  const { data } = await serverApi().GET('/v1/city-summaries', {
    params: { query: { ids: String(cityId) } },
  });
  return data?.items[0] ?? null;
}

/** Cities whose name starts with or resembles the text, for the map's search bar (FR-SRCH-001). */
export async function findCities(text: string): Promise<CitySearchResult[]> {
  const q = text.trim();
  if (!q) return [];
  const { data } = await serverApi().GET('/v1/cities', { params: { query: { q, limit: 8 } } });
  return data?.items ?? [];
}
