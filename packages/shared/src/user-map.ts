import { z } from 'zod';
import { capitalStatusSchema } from './city.ts';
import { settlementTypeSchema } from './city-search.ts';

/** What the map needs to place a city and size its marker (FR-MAP-005), and to list it. */
export const mapCitySchema = z.object({
  cityId: z.number().int(),
  /** The local name, for the lists next to the map. */
  name: z.string(),
  countryCode: z.string(),
  /** The English names of the country and the first-level region, for the card on hover (§6.1). */
  countryName: z.string(),
  regionName: z.string().nullable(),
  longitude: z.number(),
  latitude: z.number(),
  settlementType: settlementTypeSchema,
  /** A capital's name on the map is as large as that of a capital without a marker. */
  capitalStatus: capitalStatusSchema,
  population: z.number().int().nullable(),
});

export type MapCity = z.infer<typeof mapCitySchema>;

/**
 * A city of the Visited list on the map, with what the map modes show (FR-MAP-005). As in the
 * Visited list, which lived-in city is the current one is not part of it (FR-PROF-003).
 */
export const visitedMapCitySchema = mapCitySchema.extend({
  /** Dated and undated visits together. Zero for a lived-in city without visits (BR-016). */
  visitCount: z.number().int().min(0),
  livedIn: z.boolean(),
  /** The user's subjective rating; null if the user has not rated the city. */
  rating: z.number().nullable(),
});

export type VisitedMapCity = z.infer<typeof visitedMapCitySchema>;

/**
 * All cities of a user's map at once: the Visited list, the Planned list and the Wishlist
 * (FR-MAP-005, FR-MAP-006). Not paginated, because the map shows them all together.
 */
export const userMapSchema = z.object({
  visited: z.array(visitedMapCitySchema),
  planned: z.array(mapCitySchema),
  wishlist: z.array(mapCitySchema),
});

export type UserMap = z.infer<typeof userMapSchema>;
