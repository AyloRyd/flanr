ALTER TABLE "cities" ADD COLUMN "first_mentioned" smallint;--> statement-breakpoint
ALTER TABLE "wikidata_entities" ADD COLUMN "first_mentioned" smallint;--> statement-breakpoint
-- Items fetched before the earliest written record was read are fetched again by the next
-- Wikidata import, whatever its refresh age (FR-CITY-002).
UPDATE "wikidata_entities" SET "fetched_at" = '-infinity';
