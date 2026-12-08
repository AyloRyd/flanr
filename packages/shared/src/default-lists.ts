import { z } from 'zod';
import { paginated } from './pagination.ts';

/** A city in the Planned list (FR-LIST-002). */
export const plannedCitySchema = z.object({
  cityId: z.number().int(),
  addedAt: z.string(),
});

export type PlannedCity = z.infer<typeof plannedCitySchema>;

export const plannedCityPageSchema = paginated(plannedCitySchema);

/** A city in the Wishlist (FR-LIST-011): the same as a planned one. */
export const wishlistCitySchema = z.object({
  cityId: z.number().int(),
  addedAt: z.string(),
});

export type WishlistCity = z.infer<typeof wishlistCitySchema>;

export const wishlistCityPageSchema = paginated(wishlistCitySchema);

/**
 * A city in the Visited list (FR-LIST-001). The list is derived: a city is in it when the user
 * has a visit to it or has marked it as a lived-in city (BR-004). Others see the same on a
 * public profile (FR-PROF-004); which lived-in city is the current one, the home location, is
 * not part of it (FR-PROF-003).
 */
export const visitedCitySchema = z.object({
  cityId: z.number().int(),
  /** Dated and undated visits together. Zero for a lived-in city without visits (BR-016). */
  visitCount: z.number().int().min(0),
  livedIn: z.boolean(),
});

export type VisitedCity = z.infer<typeof visitedCitySchema>;

export const visitedCityPageSchema = paginated(visitedCitySchema);
