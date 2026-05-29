import type { Metadata, Viewport } from "next";
import { Work_Sans } from 'next/font/google';
import "../globals.css";
import { cn } from "@/lib/utils";
import { MoreMenuProvider } from "@/components/layout/more-menu-context";
import { MoreMenuPanel } from "@/components/layout/more-menu-panel";
import { RootMoreMenuPanelLinks } from "./root-more-menu-panel-links";
import { AppWrapper } from "@/components/layout/app-wrapper";
import { Header } from "@/components/layout/header";
import { RootHeader } from "./root-header";
import { RootFooter } from "./root-footer";

const workSans = Work_Sans({
  subsets: ['latin'],
  display: 'swap',
  variable:'--font-sans',
})

export const metadata: Metadata = {
  title: "Sip Fest Passport",
  description: "Your companion for your local Hot Chocolate Fest events.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={cn("font-sans", workSans.variable)}>
      <body className={`antialiased bg-cream text-burgundy ${workSans.className}`}>
        <MoreMenuProvider>
          <MoreMenuPanel>
            <RootMoreMenuPanelLinks />
          </MoreMenuPanel>
          <AppWrapper className="flex flex-col min-h-dvh">
            <Header>
              <RootHeader />
            </Header>
            <main className="flex-1">{children}</main>
            <RootFooter />
          </AppWrapper>
        </MoreMenuProvider>
      </body>
    </html>
  );
}
