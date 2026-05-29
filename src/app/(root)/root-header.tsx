"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const navLinkClass =
  "flex min-h-[44px] min-w-[44px] items-center justify-center rounded-sm px-2 text-sm font-medium text-burgundy hover:bg-burgundy/10";

export function RootHeader() {
  const pathname = usePathname();

  const linkClass = (href: string) =>
    cn(
      navLinkClass,
      pathname === href && "bg-burgundy/10",
    );

  return (
    <>
      <div className="flex">
        <Link href="/" className="font-semibold inline-link" aria-label="Sip Fest Passport">
          Sip Fest Passport
        </Link>
      </div>
      <nav className="hidden items-center gap-1 sm:gap-4 md:flex">
        <Link href="/" className={linkClass("/")}>
          Active Events
        </Link>
        <Link href="/about" className={linkClass("/about")}>
          About
        </Link>
      </nav>
    </>
  );
}
