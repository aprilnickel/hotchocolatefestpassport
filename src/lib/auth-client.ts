"use client";

import { createAuthClient } from "better-auth/react";

const fallbackBaseUrl =
  process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

export const authClient = createAuthClient({
  // Same host as the page (e.g. tenant subdomain). Avoids cross-origin calls
  // to NEXT_PUBLIC_APP_URL / BETTER_AUTH_URL, which the API handler does not
  // answer with CORS. Server OAuth redirect_uri still uses BETTER_AUTH_URL.
  baseURL:
    typeof window !== "undefined" ? window.location.origin : fallbackBaseUrl,
  plugins: [],
});
