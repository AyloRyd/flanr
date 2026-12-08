CREATE TABLE "commons_files" (
	"name" text PRIMARY KEY NOT NULL,
	"missing" boolean DEFAULT false NOT NULL,
	"current_name" text,
	"licence_code" text,
	"licence_name" text,
	"licence_url" text,
	"author" text,
	"attribution_required" boolean DEFAULT true NOT NULL,
	"restrictions" text[] DEFAULT '{}'::text[] NOT NULL,
	"mime" text,
	"width" integer,
	"height" integer,
	"fetched_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "cities" ADD COLUMN "flag_file" text;--> statement-breakpoint
ALTER TABLE "cities" ADD COLUMN "coat_of_arms_file" text;--> statement-breakpoint
ALTER TABLE "wikidata_entities" ADD COLUMN "flag_file" text;--> statement-breakpoint
ALTER TABLE "wikidata_entities" ADD COLUMN "coat_of_arms_file" text;--> statement-breakpoint
-- Items fetched before the flag and coat of arms were read are fetched again by the next
-- Wikidata import, whatever its refresh age (FR-CITY-012).
UPDATE "wikidata_entities" SET "fetched_at" = '-infinity';
