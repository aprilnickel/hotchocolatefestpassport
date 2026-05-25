ALTER TABLE "vendors" DROP CONSTRAINT IF EXISTS "vendors_slug_unique";--> statement-breakpoint
DROP INDEX IF EXISTS "vendors_slug_unique";
