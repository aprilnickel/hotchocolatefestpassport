"use server";

import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { db } from "@/db";
import { wishlistItems, drinks } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { z } from "zod";
import { randomUUID } from "crypto";
import { getEventFromHeaders } from "@/lib/current-event";
import { revalidateEventPaths } from "@/lib/revalidate-event-paths";

const drinkIdSchema = z.string().min(1, "Drink ID is required").max(100);

export async function addToWishlist(drinkId: string) {
  const parsed = drinkIdSchema.safeParse(drinkId);
  if (!parsed.success) {
    const msg = parsed.error.errors[0]?.message ?? "Invalid drink";
    return { success: false, error: msg };
  }
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user?.id) {
    return { success: false, error: "Sign in to add drink to wishlist" };
  }

  const event = await getEventFromHeaders();
  if (!event) {
    return {
      success: false,
      error: "Open this page from an event site to use your wishlist.",
    };
  }

  const [existing] = await db
    .select({
      id: drinks.id,
      eventId: drinks.eventId,
      slug: drinks.slug,
    })
    .from(drinks)
    .where(eq(drinks.id, parsed.data))
    .limit(1);
  if (!existing || existing.eventId !== event.id) {
    return { success: false, error: "Drink not found" };
  }

  await db
    .insert(wishlistItems)
    .values({
      id: randomUUID(),
      userId: session.user.id,
      drinkId: parsed.data,
    })
    .onConflictDoNothing({
      target: [wishlistItems.userId, wishlistItems.drinkId],
    });

  revalidateEventPaths(event.slug, existing.slug);
  return { success: true };
}

export async function removeFromWishlist(drinkId: string) {
  const parsed = drinkIdSchema.safeParse(drinkId);
  if (!parsed.success) {
    const msg = parsed.error.errors[0]?.message ?? "Invalid drink";
    return { success: false, error: msg };
  }
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user?.id) {
    return { success: false, error: "Sign in to remove drink from wishlist" };
  }

  const event = await getEventFromHeaders();
  if (!event) {
    return {
      success: false,
      error: "Open this page from an event site to use your wishlist.",
    };
  }

  const [existing] = await db
    .select({
      id: drinks.id,
      eventId: drinks.eventId,
      slug: drinks.slug,
    })
    .from(drinks)
    .where(eq(drinks.id, parsed.data))
    .limit(1);
  if (!existing || existing.eventId !== event.id) {
    return { success: false, error: "Drink not found" };
  }

  await db
    .delete(wishlistItems)
    .where(
      and(
        eq(wishlistItems.userId, session.user.id),
        eq(wishlistItems.drinkId, parsed.data)
      )
    );

  revalidateEventPaths(event.slug, existing.slug);
  return { success: true };
}
