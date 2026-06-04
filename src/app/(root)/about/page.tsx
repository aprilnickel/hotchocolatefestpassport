import { PlatformAboutSection } from "@/components/about/platform-about-section";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "About | Sip Fest Passport",
  description:
    "Learn more about the Sip Fest Passport app and its roots serving the Vancouver Hot Chocolate Festival.",
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-6">
      <h1 className="mb-2 text-2xl font-bold hidden md:block">About</h1>
      <PlatformAboutSection />
    </div>
  );
}
