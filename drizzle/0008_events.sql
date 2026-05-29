CREATE TYPE "public"."event_status" AS ENUM('draft', 'published', 'archived');--> statement-breakpoint
CREATE TABLE IF NOT EXISTS "events" (
	"id" text PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"about_html" text,
	"starts_on" date,
	"ends_on" date,
	"status" "event_status" DEFAULT 'published' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "events_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
INSERT INTO "events" ("id", "slug", "name", "description", "about_html", "starts_on", "ends_on", "status")
SELECT 'evt_yvrhcf2026', 'yvrhcf2026', 'Vancouver Hot Chocolate Fest 2026', NULL, NULL, NULL, NULL, 'published'::event_status
WHERE NOT EXISTS (SELECT 1 FROM "events" WHERE "slug" = 'yvrhcf2026');
--> statement-breakpoint
ALTER TABLE "vendors" ADD COLUMN IF NOT EXISTS "event_id" text;
--> statement-breakpoint
UPDATE "vendors" SET "event_id" = 'evt_yvrhcf2026' WHERE "event_id" IS NULL;
--> statement-breakpoint
ALTER TABLE "vendors" ALTER COLUMN "event_id" SET NOT NULL;
--> statement-breakpoint
ALTER TABLE "vendors" ADD CONSTRAINT "vendors_event_id_events_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "vendors" DROP CONSTRAINT IF EXISTS "vendors_slug_key";
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "vendors_event_slug" ON "vendors" USING btree ("event_id","slug");
--> statement-breakpoint
ALTER TABLE "drinks" ADD COLUMN IF NOT EXISTS "event_id" text;
--> statement-breakpoint
UPDATE "drinks" AS d SET "event_id" = v."event_id" FROM "vendors" AS v WHERE d."vendor_id" = v."id";
--> statement-breakpoint
ALTER TABLE "drinks" ALTER COLUMN "event_id" SET NOT NULL;
--> statement-breakpoint
ALTER TABLE "drinks" ADD CONSTRAINT "drinks_event_id_events_id_fk" FOREIGN KEY ("event_id") REFERENCES "public"."events"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
CREATE UNIQUE INDEX IF NOT EXISTS "drinks_event_slug" ON "drinks" USING btree ("event_id","slug");
