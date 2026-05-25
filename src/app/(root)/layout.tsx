import type { Metadata, Viewport } from "next";
import { Work_Sans } from 'next/font/google';
import "../globals.css";
import { cn } from "@/lib/utils";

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
        <main className="pb-20 md:pb-0">{children}</main>
      </body>
    </html>
  );
}
