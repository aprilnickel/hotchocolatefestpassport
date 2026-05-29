"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AboutIcon } from "@/components/icons/about-icon";
import { LightbulbIcon } from "@/components/icons/lightbulb-icon";
import { BugIcon } from "@/components/icons/bug-icon";
import { useMoreMenu } from "@/components/layout/more-menu-context";
import { HomeIcon } from "@/components/icons/home-icon";
import { cn } from "@/lib/utils";

export function RootMoreMenuPanelLinks() {
  const pathname = usePathname();
  const menu = useMoreMenu();
  if (!menu) return null;

  const { setOpen } = menu;
  const close = () => setOpen(false);

  const linkClass = (href: string) =>
    cn(
      "more-menu-btn",
      pathname === href && "active",
    );

  return (
    <>
      <li>
        <Link href="/" className={linkClass("/")} onClick={close}>
          <HomeIcon active={false} />
          Active Events
        </Link>
      </li>
      <li>
        <Link href="/about" className={linkClass("/about")} onClick={close}>
          <AboutIcon />
          About
        </Link>
      </li>
      <li>
        <button type="button" className="more-menu-btn posthog-feedback-btn-feature-request">
          <LightbulbIcon />
          Request a feature
        </button>
      </li>
      <li>
        <button type="button" className="more-menu-btn posthog-feedback-btn-bug-report">
          <BugIcon />
          Report a bug
        </button>
      </li>
    </>
  );
}
