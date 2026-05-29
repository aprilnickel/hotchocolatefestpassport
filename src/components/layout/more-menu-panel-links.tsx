"use client";

import { authClient } from "@/lib/auth-client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { HomeIcon } from "@/components/icons/home-icon";
import { CoffeeMugIcon } from "@/components/icons/coffee-mug-icon";
import { StorefrontIcon } from "@/components/icons/storefront-icon";
import { BookmarkIcon } from "@/components/icons/bookmark-icon";
import { JournalIcon } from "@/components/icons/journal-icon";
import { AboutIcon } from "@/components/icons/about-icon";
import { LightbulbIcon } from "@/components/icons/lightbulb-icon";
import { BugIcon } from "@/components/icons/bug-icon";
import { SignInIcon } from "@/components/icons/sign-in-icon";
import { SignOutIcon } from "@/components/icons/sign-out-icon";
import { useMoreMenu } from "./more-menu-context";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", label: "Home", Icon: HomeIcon },
  { href: "/drinks", label: "Drinks", Icon: CoffeeMugIcon },
  { href: "/vendors", label: "Vendors", Icon: StorefrontIcon },
  { href: "/wishlist", label: "Wishlist", Icon: BookmarkIcon },
  { href: "/journal", label: "Journal", Icon: JournalIcon },
  { href: "/about", label: "About", Icon: AboutIcon },
];

export function MoreMenuPanelLinks() {
  const pathname = usePathname();
  const menu = useMoreMenu();
  const { data: session } = authClient.useSession();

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
      {links.map((link) => (
        <li key={link.href}>
          <Link href={link.href} className={linkClass(link.href)} onClick={close}>
            <link.Icon active={pathname === link.href} />
            {link.label}
          </Link>
        </li>
      ))}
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
      {session ? (
        <li>
          <button
            type="button"
            onClick={() => {
              close();
              authClient.signOut({
                fetchOptions: {
                  onSuccess: () => {
                    window.location.href = "/";
                  },
                },
              });
            }}
            className="more-menu-btn"
          >
            <SignOutIcon />
            Sign Out
          </button>
        </li>
      ) : (
        <li>
          <Link href="/sign-in" className="more-menu-btn" onClick={close}>
            <SignInIcon />
            Sign In
          </Link>
        </li>
      )}
    </>
  );
}
