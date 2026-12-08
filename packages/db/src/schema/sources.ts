import {
  boolean,
  char,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  real,
  smallint,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';
import { sql } from 'drizzle-orm';

/** External data sources with their licence and required attribution (NFR-LIC-001…003). */
export const dataSources = pgTable('data_sources', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  url: text('url').notNull(),
  licence: text('licence').notNull(),
  licenceUrl: text('licence_url').notNull(),
  attribution: text('attribution').notNull(),
});

export const importStatusEnum = pgEnum('import_status', ['running', 'succeeded', 'failed']);

/** One run of a city data import (FR-CITY-006). */
export const importRuns = pgTable('import_runs', {
  id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
  sourceId: text('source_id')
    .notNull()
    .references(() => dataSources.id),
  countryCode: char('country_code', { length: 2 }).notNull(),
  /** Timestamp of the source data, for example the replication timestamp of the OSM extract. */
  sourceTimestamp: timestamp('source_timestamp', { withTimezone: true }),
  status: importStatusEnum('status').notNull().default('running'),
  startedAt: timestamp('started_at', { withTimezone: true }).notNull().defaultNow(),
  finishedAt: timestamp('finished_at', { withTimezone: true }),
  stats: jsonb('stats'),
  error: text('error'),
});

/**
 * Our copy of the Wikidata items that cities link to, reduced to the fields Flanr uses.
 * The import fills it; cities are enriched from it without calling Wikidata (FR-CITY-006).
 */
export const wikidataEntities = pgTable('wikidata_entities', {
  /** Wikidata item ID, for example Q365. */
  id: text('id').primaryKey(),
  labelEn: text('label_en'),
  /** Other names by language code: { "en": ["Koeln"], "de": ["Cöln"] }. */
  aliases: jsonb('aliases').$type<Record<string, string[]>>().notNull(),
  population: integer('population'),
  populationYear: smallint('population_year'),
  areaKm2: real('area_km2'),
  elevationM: integer('elevation_m'),
  website: text('website'),
  founded: smallint('founded'),
  /** Year of the earliest written record (P1249). */
  firstMentioned: smallint('first_mentioned'),
  /** Wikipedia article URLs by site: { "enwiki": "https://en.wikipedia.org/wiki/Cologne" }. */
  wikipediaUrls: jsonb('wikipedia_urls').$type<Record<string, string>>().notNull(),
  /** Commons file of the flag (P41), such as "Flagge Köln.svg". */
  flagFile: text('flag_file'),
  /** Commons file of the coat of arms (P94). */
  coatOfArmsFile: text('coat_of_arms_file'),
  fetchedAt: timestamp('fetched_at', { withTimezone: true }).notNull().defaultNow(),
});

/**
 * Our copy of the licence and author of the Wikimedia Commons files that cities show: their flags
 * and coats of arms (FR-CITY-012, BR-018, NFR-LIC-003). The file itself stays on Commons.
 */
export const commonsFiles = pgTable('commons_files', {
  /** File name without the "File:" prefix, with spaces, as Wikidata holds it. */
  name: text('name').primaryKey(),
  /** True when Commons has no such file, for example because it was deleted. */
  missing: boolean('missing').notNull().default(false),
  /** The name the file has now on Commons, which differs from name when it was renamed. */
  currentName: text('current_name'),
  /** Commons' licence code, such as pd, cc0, cc-by-4.0 or cc-by-sa-3.0-de. */
  licenceCode: text('licence_code'),
  /** The licence's short name for display, such as "CC BY-SA 4.0". */
  licenceName: text('licence_name'),
  licenceUrl: text('licence_url'),
  /** The author as plain text, without the markup Commons gives it in. */
  author: text('author'),
  attributionRequired: boolean('attribution_required').notNull().default(true),
  /** Restrictions besides copyright, such as insignia for official symbols. */
  restrictions: text('restrictions')
    .array()
    .notNull()
    .default(sql`'{}'::text[]`),
  mime: text('mime'),
  width: integer('width'),
  height: integer('height'),
  fetchedAt: timestamp('fetched_at', { withTimezone: true }).notNull().defaultNow(),
});
