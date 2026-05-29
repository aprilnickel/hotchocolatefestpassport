import { getProtocol, getRootDomain, rootHostname } from "@/lib/root-domain";

/**
 * Cookie `Domain` for sharing auth (including OAuth state) between apex and
 * event subdomains. Required when sign-in runs on a tenant host but Google
 * redirects to the apex `BETTER_AUTH_URL` callback.
 */
export function getAuthCookieDomain(): string {
  const explicit = process.env.AUTH_COOKIE_DOMAIN?.trim();
  if (explicit) return explicit;
  return rootHostname();
}

/** Wildcard trusted-origin patterns for all event subdomains of this app. */
export function eventSubdomainOriginPatterns(): string[] {
  const root = getRootDomain();
  const proto = getProtocol();
  return [`${proto}://*.${root}`];
}
