import {
  getDrinksWithVendors,
  getWishlistDrinkIds,
} from "@/lib/queries";
import { getCachedEventBySlug } from "@/lib/current-event";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { DrinksList } from "./drinks-list";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

type Props = { params: Promise<{ event: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { event: slug } = await params;
  const event = await getCachedEventBySlug(slug);
  if (!event) return { title: "Drinks | Sip Fest Passport" };
  return {
    title: `Drinks | ${event.name}`,
    description:
      event.description ?? `Browse all drinks for ${event.name}.`,
  };
}

export default async function DrinksPage({ params }: Props) {
  const { event: slug } = await params;
  const event = await getCachedEventBySlug(slug);
  if (!event) notFound();

  const [drinks, session] = await Promise.all([
    getDrinksWithVendors(event.id),
    auth.api.getSession({ headers: await headers() }),
  ]);
  const wishlistIds = session?.user?.id
    ? await getWishlistDrinkIds(session.user.id, event.id)
    : null;
  const wishlistDrinkIds = wishlistIds ? [...wishlistIds] : [];

  return (
    <main className="mx-auto max-w-4xl px-4 py-6">
      <h1 className="mb-6 text-2xl font-bold hidden md:block">Festival Drinks</h1>
      {drinks.length === 0 ? (
        <p>There are no drinks yet. Check back later for updates.</p>
      ) : (
        <DrinksList
          drinks={drinks}
          wishlistDrinkIds={wishlistDrinkIds}
          showWishlistButton={!!session?.user}
        />
      )}
    </main>
  );
}
