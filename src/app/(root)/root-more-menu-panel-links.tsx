"use client";

import Link from "next/link";
import { AboutIcon } from "@/components/icons/about-icon";
import { LightbulbIcon } from "@/components/icons/lightbulb-icon";
import { BugIcon } from "@/components/icons/bug-icon";
import { useMoreMenu } from "@/components/layout/more-menu-context";
import { HomeIcon } from "@/components/icons/home-icon";

export function RootMoreMenuPanelLinks() {
  const menu = useMoreMenu();
  if (!menu) return null;

  const { setOpen } = menu;
  const close = () => setOpen(false);

  return (
    <>
      <li>
        <Link href="/" className="more-menu-btn" onClick={close}>
          <HomeIcon active={false} />
          Active Events
        </Link>
      </li>
      <li>
        <Link href="/about" className="more-menu-btn" onClick={close}>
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
