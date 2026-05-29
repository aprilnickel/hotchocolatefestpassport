import { getAllVendors } from "@/lib/queries";
import { getCachedEventBySlug } from "@/lib/current-event";
import { VendorCard } from "./vendor-card";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ event: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { event: slug } = await params;
  const event = await getCachedEventBySlug(slug);
  if (!event) notFound();
  return {
    title: `Vendors | ${event.name}`,
    description: event.description ?? `Browse vendors for ${event.name}.`,
  };
}

export default async function VendorsPage({ params }: Props) {
  const { event: slug } = await params;
  const event = await getCachedEventBySlug(slug);
  if (!event) notFound();

  const vendorList = await getAllVendors(event.id);

  return (
    <main className="mx-auto max-w-4xl px-4 py-6">
      <h1 className="mb-6 text-2xl font-bold hidden md:block">Vendors</h1>
      {vendorList.length === 0 ? (
        <p>There are no vendors yet. Check back later for updates.</p>
      ) : (
        <ul className="space-y-3 list-none">
          {vendorList.map((vendor) => (
            <VendorCard key={vendor.id} vendor={vendor} />
          ))}
        </ul>
      )}
    </main>
  );
}
