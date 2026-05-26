"use client";

import { authClient } from "@/lib/auth-client";
import Link from "next/link";
import { AboutIcon } from "@/components/icons/about-icon";
import { LightbulbIcon } from "@/components/icons/lightbulb-icon";
import { BugIcon } from "@/components/icons/bug-icon";
import { SignInIcon } from "@/components/icons/sign-in-icon";
import { SignOutIcon } from "@/components/icons/sign-out-icon";
import { useMoreMenu } from "./more-menu-context";

export function MoreMenuPanelLinks() {
  const menu = useMoreMenu();
  const { data: session } = authClient.useSession();

  if (!menu) return null;

  const { setOpen } = menu;
  const close = () => setOpen(false);

  return (
    <>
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
