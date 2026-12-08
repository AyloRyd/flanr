import { integer, pgTable, primaryKey, timestamp } from 'drizzle-orm/pg-core';
import { cities } from './cities.ts';
import { users } from './users.ts';

/**
 * The Wishlist: a set of cities per user that they dream of rather than plan (FR-LIST-011). A
 * city is never both here and in the Planned or Visited list (BR-004).
 */
export const wishlistCities = pgTable(
  'wishlist_cities',
  {
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    cityId: integer('city_id')
      .notNull()
      .references(() => cities.id),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [primaryKey({ columns: [table.userId, table.cityId] })],
);
