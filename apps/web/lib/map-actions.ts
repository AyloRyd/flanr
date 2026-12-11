'use server';

import type { CityEmblem, CitySearchResult, CitySummary } from '@flanr/shared';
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

/** The pictures of a city's flag and coat of arms, each null where there is none to show. */
export interface CityEmblemImages {
  flag: string | null;
  coatOfArms: string | null;
}

const imageOf = (emblem: CityEmblem) => (emblem.status === 'available' ? emblem.imageUrl : null);

/** The flag and coat of arms of a city, for its card on the map (§6.1, FR-CITY-012). */
export async function loadCityEmblems(cityId: number): Promise<CityEmblemImages | null> {
  const { data } = await serverApi().GET('/v1/cities/{cityId}', {
    params: { path: { cityId } },
  });
  return data ? { flag: imageOf(data.flag), coatOfArms: imageOf(data.coatOfArms) } : null;
}
