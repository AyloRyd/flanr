CREATE TABLE "municipality_tile_shapes" (
	"municipality_id" integer NOT NULL,
	"min_zoom" smallint NOT NULL,
	"max_zoom" smallint NOT NULL,
	"geom" geometry(MultiLineString, 3857) NOT NULL,
	CONSTRAINT "municipality_tile_shapes_municipality_id_min_zoom_pk" PRIMARY KEY("municipality_id","min_zoom")
);
--> statement-breakpoint
ALTER TABLE "municipality_tile_shapes" ADD CONSTRAINT "municipality_tile_shapes_municipality_id_municipalities_id_fk" FOREIGN KEY ("municipality_id") REFERENCES "public"."municipalities"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "municipality_tile_shapes_geom_gix" ON "municipality_tile_shapes" USING gist ("geom");