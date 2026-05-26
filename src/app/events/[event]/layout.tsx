import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Toaster } from "sonner";
import { Header } from "@/components/layout/header";
import { MobileHeaderTitle } from "@/components/layout/mobile-header-title";
import { DesktopHeaderTitle } from "@/components/layout/desktop-header-title";
import { DesktopNavbar } from "@/components/layout/desktop-navbar";
import { MobileNavbarSlideWrapper } from "@/components/layout/mobile-navbar-slide-wrapper";
import { MoreMenuProvider } from "@/components/layout/more-menu-context";
import { MoreMenuPanel } from "@/components/layout/more-menu-panel";
import { MoreMenuPanelLinks } from "@/components/layout/more-menu-panel-links";
import { AppWrapper } from "@/components/layout/app-wrapper";
import { Work_Sans } from 'next/font/google';
import "../../globals.css";
import { getCachedEventBySlug } from "@/lib/current-event";
import { CurrentEventProvider } from "@/components/layout/event-context";
import { ActivePageProvider } from "@/components/layout/active-page-context";
import { cn } from "@/lib/utils";

const workSans = Work_Sans({
  subsets: ['latin'],
  display: 'swap',
  variable:'--font-sans',
})

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

type Props = { params: Promise<{ event: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { event: slug } = await params;
  const event = await getCachedEventBySlug(slug);
  if (!event) notFound();
  return {
    title: `${event.name} | Sip Fest Passport`,
    description:
      event.description ??
      `Your companion app for ${event.name}. Browse vendors & drinks, create your wishlist, and keep a journal.`,
  };
}

export default async function EventSegmentRootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ event: string }>;
}>) {
  const { event: eventSlug } = await params;
  const event = await getCachedEventBySlug(eventSlug);
  if (!event) notFound();

  return (
    <html lang="en" className={cn("font-sans", workSans.variable)}>
      <body className={`antialiased bg-cream text-burgundy ${workSans.className}`}>
        <ActivePageProvider>
          <CurrentEventProvider value={event}>
            <MoreMenuProvider>
              <MoreMenuPanel>
                <MoreMenuPanelLinks />
              </MoreMenuPanel>
              <AppWrapper>
                <Header>
                  <MobileHeaderTitle />
                  <DesktopHeaderTitle />
                  <DesktopNavbar />
                </Header>
                <main className="pb-20 md:pb-0">{children}</main>
              </AppWrapper>
              <MobileNavbarSlideWrapper />
            </MoreMenuProvider>
          </CurrentEventProvider>
        </ActivePageProvider>
        <Toaster richColors closeButton position="top-center" />
      </body>
    </html>
  );
}
