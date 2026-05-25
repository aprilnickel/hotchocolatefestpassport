import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getCachedEventBySlug } from "@/lib/current-event";
import { PlatformAboutSection } from "@/components/about/platform-about-section";

type Props = { params: Promise<{ event: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { event: slug } = await params;
  const event = await getCachedEventBySlug(slug);
  if (!event) notFound();
  return {
    title: `About | ${event.name}`,
    description:
      event.description ??
      `About ${event.name} & the companion app to go with it.`,
  };
}

export default async function EventAboutPage({ params }: Props) {
  const { event: slug } = await params;
  const event = await getCachedEventBySlug(slug);
  if (!event) notFound();

  return (
    <main className="mx-auto max-w-4xl px-4 py-6">
      <h1 className="mb-2 hidden text-2xl font-bold md:block">About</h1>

      <section className="mb-8">
        <h2 className="mb-2 text-lg font-semibold text-burgundy">About {event.name}</h2>

        {event.aboutHtml && (
          <div
            className="[&_p+p]:mt-2 mb-2 text-burgundy/90"
            dangerouslySetInnerHTML={{ __html: event.aboutHtml }}
          />
        )}

        {event.websiteUrl && (
          <a
            href={event.websiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex items-center gap-1.5 text-sm font-medium underline hover:no-underline inline-link"
          >
            Visit official festival website
            <span className="inline-flex shrink-0" aria-hidden>
              <svg
                className="size-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                <polyline points="15 3 21 3 21 9" />
                <line x1="10" y1="14" x2="21" y2="3" />
              </svg>
            </span>
          </a>
        )}
      </section>

      <PlatformAboutSection />
    </main>
  );
}
