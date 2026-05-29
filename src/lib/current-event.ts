import { cache } from "react";
import { headers } from "next/headers";
import { getPublicEventBySlug, type EventRow } from "@/lib/queries";
import { getSubdomainFromHost } from "@/lib/root-domain";

export const getCachedEventBySlug = cache(
  async (slug: string): Promise<EventRow | null> => {
    return getPublicEventBySlug(slug);
  }
);

export const getCurrentEvent = getCachedEventBySlug;

/**
 * Resolve the current festival event from the Host header (tenant subdomain).
 * Returns null on apex hosts.
 */
export async function getEventFromHeaders(): Promise<EventRow | null> {
  const host = (await headers()).get("host") ?? "";
  const slug = getSubdomainFromHost(host);
  if (!slug) return null;
  return getCachedEventBySlug(slug);
}
