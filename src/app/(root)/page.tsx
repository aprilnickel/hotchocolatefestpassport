import Link from "next/link";
import { headers } from "next/headers";
import { getPublishedEvents } from "@/lib/queries";
import { getRootDomain } from "@/lib/root-domain";

export default async function HomePage() {
  const [events, hdrs] = await Promise.all([
    getPublishedEvents(),
    headers(),
  ]);

  const root = getRootDomain();
  const proto =
    hdrs.get("x-forwarded-proto") ??
    (process.env.NODE_ENV === "production" ? "https" : "http");

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-2xl font-bold">Sip Fest Passport</h1>
      <p className="mt-2">
        Pick a festival to browse drinks and vendors, track your wishlist, and
        keep a journal of what you&apos;ve sipped.
      </p>

      <h2 className="mt-10 text-lg font-semibold">Festivals</h2>
      {events.length === 0 ? (
        <p className="mt-3 text-burgundy/90">No published festivals yet.</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {events.map((event) => {
            const href = `${proto}://${event.slug}.${root}`;
            return (
              <li key={event.id}>
                <Link
                  href={href}
                  className="block rounded-lg border border-burgundy/40 bg-white/60 px-4 py-4 font-medium shadow-sm transition hover:border-burgundy/60 hover:shadow-md"
                >
                  {event.name}
                  {event.description && (
                    <span className="mt-1 block text-sm font-normal opacity-80">
                      {event.description}
                    </span>
                  )}
                  <span className="mt-2 block text-xs font-normal opacity-70">
                    {href.replace(/^https?:\/\//, "")}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
