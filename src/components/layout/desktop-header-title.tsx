"use client";

import Link from "next/link";
import { useCurrentEvent } from "./event-context";

export function DesktopHeaderTitle() {
  const event = useCurrentEvent();
  const titleText = event?.name ?? "Sip Fest Passport";

  return (
    <div className="hidden md:flex">
      <Link href="/" className="font-semibold inline-link">
        {titleText}
      </Link>
    </div>
  );
}
