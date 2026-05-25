import { PlatformAboutSection } from "@/components/about/platform-about-section";

export const metadata = {
  title: "About | Sip Fest Passport",
  description:
    "Learn more about the Sip Fest Passport app and its roots serving the Vancouver Hot Chocolate Festival.",
};

export default function AboutPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-6">
      <h1 className="mb-2 text-2xl font-bold hidden md:block">About</h1>
      <p className="mb-8 text-burgundy/90">
        Learn more about the festival, and the story of how the companion app
        came to be.
      </p>
      <PlatformAboutSection />
    </main>
  );
}
