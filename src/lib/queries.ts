import { eq, asc, desc, inArray, and } from "drizzle-orm";
import { db } from "@/db";
import {
  drinks,
  vendors,
  wishlistItems,
  vendorLocations,
  vendorUrls,
  journalEntries,
  events,
} from "@/db/schema";
import { cache } from "react";

export type Drink = {
  id: string;
  slug: string;
  externalId: string | null;
  name: string;
  flavourNotes: string | null;
  description: string | null;
};

export type DrinkWithVendor = typeof drinks.$inferSelect & {
  vendor: typeof vendors.$inferSelect & {
    vendorLocations: typeof vendorLocations.$inferSelect[];
  };
};

export type WishlistItemRow = {
  id: string;
  drinkId: string;
  drinkName: string;
  drinkSlug: string;
  flavourNotes: string | null;
  vendorName: string;
  vendorSlug: string;
  vendorNeighbourhoods: string[];
};

export type JournalEntryRow = {
  id: string;
  drinkId: string;
  drinkExternalId: string | null;
  drinkName: string;
  drinkSlug: string;
  flavourNotes: string | null;
  vendorName: string;
  vendorSlug: string;
  vendorNeighbourhoods: string[];
  journaledAt: Date;
};

export type Vendor = {
  id: string;
  slug: string;
  name: string;
  neighbourhoods: string[];
  drinks: Drink[];
};

export type EventRow = typeof events.$inferSelect;

export async function getPublishedEvents(): Promise<EventRow[]> {
  return db.query.events.findMany({
    where: eq(events.status, "published"),
    orderBy: [asc(events.startsOn), asc(events.name)],
  });
}

export async function getPublicEventBySlug(
  slug: string
): Promise<EventRow | null> {
  const row = await db.query.events.findFirst({
    where: and(eq(events.slug, slug), eq(events.status, "published")),
  });
  return row ?? null;
}

/** @alias getPublicEventBySlug */
export const getEventBySlug = getPublicEventBySlug;

async function getVendorLocationsByVendorIds(vendorIds: string[]) {
  return db
    .select({
      vendorId: vendorLocations.vendorId,
      neighbourhood: vendorLocations.neighbourhood,
    })
    .from(vendorLocations)
    .where(inArray(vendorLocations.vendorId, vendorIds))
    .orderBy(asc(vendorLocations.vendorId));
}

async function getNeighbourhoodsByVendorIds(
  vendorIds: string[]
): Promise<Map<string, string[]>> {
  const neighbourhoodsByVendor = new Map<string, string[]>();

  if (vendorIds.length > 0) {
    const locRows = await getVendorLocationsByVendorIds(vendorIds);

    for (const loc of locRows) {
      const n = loc.neighbourhood?.trim();
      if (!n) continue;
      const list = neighbourhoodsByVendor.get(loc.vendorId);
      if (list) list.push(n);
      else neighbourhoodsByVendor.set(loc.vendorId, [n]);
    }
  }
  return neighbourhoodsByVendor;
}

export async function getDrinksWithVendors(
  eventId: string
): Promise<DrinkWithVendor[]> {
  const rows = await db.query.drinks.findMany({
    where: eq(drinks.eventId, eventId),
    columns: {
      id: true,
      externalId: true,
      name: true,
      flavourNotes: true,
      description: true,
      slug: true,
      sortOrder: true,
      vendorId: true,
      eventId: true,
    },
    with: {
      vendor: {
        columns: {
          id: true,
          name: true,
          slug: true,
          eventId: true,
        },
        with: {
          vendorLocations: {
            columns: {
              neighbourhood: true,
            },
          },
        },
      },
    },
    orderBy: [asc(drinks.externalId), asc(drinks.name)],
  });

  return rows as DrinkWithVendor[];
}

export const getDrinkBySlug = cache(async (slug: string, eventId: string) => {
  const row = await db.query.drinks.findFirst({
    where: and(eq(drinks.slug, slug), eq(drinks.eventId, eventId)),
    with: {
      vendor: {
        columns: {
          id: true,
          name: true,
          slug: true,
          eventId: true,
        },
        with: {
          vendorLocations: {
            columns: {
              neighbourhood: true,
            },
          },
        },
      },
    },
  });

  return row ?? null;
});

export const getVendorBySlug = cache(async (slug: string, eventId: string) => {
  const row = await db.query.vendors.findFirst({
    where: and(eq(vendors.slug, slug), eq(vendors.eventId, eventId)),
  });

  return row ?? null;
});

export async function getAllVendors(eventId: string): Promise<Vendor[]> {
  const rows = await db.query.vendors.findMany({
    where: eq(vendors.eventId, eventId),
    columns: {
      id: true,
      name: true,
      slug: true,
    },
    with: {
      drinks: {
        columns: {
          id: true,
          slug: true,
          externalId: true,
          name: true,
          flavourNotes: true,
          description: true,
        },
      },
      vendorLocations: {
        columns: {
          neighbourhood: true,
        },
      },
    },
  });

  return rows
    .map((vendor) => ({
      id: vendor.id,
      name: vendor.name,
      slug: vendor.slug,
      neighbourhoods: [
        ...new Set(
          vendor.vendorLocations
            .map((location) => location.neighbourhood?.trim())
            .filter((neighbourhood): neighbourhood is string =>
              Boolean(neighbourhood)
            )
        ),
      ],
      drinks: [...(vendor.drinks as Drink[])].sort((a, b) =>
        a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: "base" })
      ),
    }))
    .sort((a, b) =>
      a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: "base" })
    );
}

export async function getVendorLocations(vendorId: string) {
  return db
    .select()
    .from(vendorLocations)
    .where(eq(vendorLocations.vendorId, vendorId))
    .orderBy(asc(vendorLocations.createdAt));
}

export async function getVendorUrls(vendorId: string) {
  return db
    .select()
    .from(vendorUrls)
    .where(eq(vendorUrls.vendorId, vendorId))
    .orderBy(asc(vendorUrls.createdAt));
}

export async function getDrinksByVendorId(vendorId: string, eventId: string) {
  return db
    .select()
    .from(drinks)
    .where(and(eq(drinks.vendorId, vendorId), eq(drinks.eventId, eventId)))
    .orderBy(asc(drinks.sortOrder), asc(drinks.name));
}

/** Returns set of drink IDs that the user has in their wishlist, filtered by event. */
export async function getWishlistDrinkIds(
  userId: string,
  eventId: string
): Promise<Set<string>> {
  const rows = await db
    .select({ drinkId: wishlistItems.drinkId })
    .from(wishlistItems)
    .innerJoin(drinks, eq(wishlistItems.drinkId, drinks.id))
    .where(
      and(eq(wishlistItems.userId, userId), eq(drinks.eventId, eventId))
    );
  return new Set(rows.map((r) => r.drinkId));
}

export async function getWishlistItemsByUser(
  userId: string,
  eventId: string
) {
  const rows = await db
    .select({
      id: wishlistItems.id,
      drinkId: drinks.id,
      drinkExternalId: drinks.externalId,
      drinkName: drinks.name,
      drinkSlug: drinks.slug,
      flavourNotes: drinks.flavourNotes,
      vendorId: drinks.vendorId,
      vendorName: vendors.name,
      vendorSlug: vendors.slug,
    })
    .from(wishlistItems)
    .innerJoin(drinks, eq(wishlistItems.drinkId, drinks.id))
    .innerJoin(vendors, eq(drinks.vendorId, vendors.id))
    .where(
      and(eq(wishlistItems.userId, userId), eq(drinks.eventId, eventId))
    )
    .orderBy(asc(drinks.name));

  const vendorIds = [...new Set(rows.map((r) => r.vendorId))];
  const neighbourhoodsByVendor = await getNeighbourhoodsByVendorIds(vendorIds);

  return rows.map((r) => ({
    ...r,
    vendorNeighbourhoods: neighbourhoodsByVendor.get(r.vendorId) ?? [],
  }));
}

export async function getJournalEntriesByUser(
  userId: string,
  eventId: string
) {
  const rows = await db
    .select({
      id: journalEntries.id,
      drinkId: drinks.id,
      drinkExternalId: drinks.externalId,
      drinkName: drinks.name,
      drinkSlug: drinks.slug,
      flavourNotes: drinks.flavourNotes,
      vendorId: drinks.vendorId,
      vendorName: vendors.name,
      vendorSlug: vendors.slug,
      journaledAt: journalEntries.journaledAt,
    })
    .from(journalEntries)
    .innerJoin(drinks, eq(journalEntries.drinkId, drinks.id))
    .innerJoin(vendors, eq(drinks.vendorId, vendors.id))
    .where(and(eq(journalEntries.userId, userId), eq(drinks.eventId, eventId)))
    .orderBy(desc(journalEntries.journaledAt));

  const vendorIds = [...new Set(rows.map((r) => r.vendorId))];
  const neighbourhoodsByVendor = await getNeighbourhoodsByVendorIds(vendorIds);

  return rows.map((r) => ({
    ...r,
    vendorNeighbourhoods: neighbourhoodsByVendor.get(r.vendorId) ?? [],
  }));
}
