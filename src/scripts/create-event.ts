/**
 * Create a festival event row (no vendors/drinks).
 *
 *   pnpm exec tsx src/scripts/create-event.ts --slug yvrhcf2027 --name "Vancouver Hot Chocolate Fest 2027" --starts-on 2027-01-19 --ends-on 2027-02-14
 */
import "../../envConfig.ts";
import { randomUUID } from "crypto";
import { db } from "@/db";
import { events } from "@/db/schema";
import { getArgValue } from "@/lib/utils";
import { eq } from "drizzle-orm";

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not set");
  }

  const slug = getArgValue("--slug");
  const name = getArgValue("--name");
  if (!slug || !name) {
    throw new Error("Required: --slug and --name");
  }

  const existing = await db.query.events.findFirst({
    where: eq(events.slug, slug),
  });
  if (existing) {
    console.error(`Event with slug "${slug}" already exists (id ${existing.id}).`);
    process.exit(1);
  }

  const startsOn = getArgValue("--starts-on") ?? null;
  const endsOn = getArgValue("--ends-on") ?? null;
  const description = getArgValue("--description") ?? null;

  const id = randomUUID();
  await db.insert(events).values({
    id,
    slug,
    name,
    description,
    aboutHtml: null,
    startsOn,
    endsOn,
    status: "published",
  });

  console.log(`Created event ${slug} (${id}).`);
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
