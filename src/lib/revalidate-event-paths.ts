import { revalidatePath } from "next/cache";

/** Next.js internal paths after subdomain rewrite (`/{eventSlug}/...`). */
export function revalidateEventPaths(eventSlug: string, drinkSlug?: string) {
  const base = `/events/${eventSlug}`;
  revalidatePath(`${base}/drinks`);
  revalidatePath(`${base}/wishlist`);
  revalidatePath(`${base}/journal`);
  if (drinkSlug) {
    revalidatePath(`${base}/drinks/${drinkSlug}`);
  }
}
