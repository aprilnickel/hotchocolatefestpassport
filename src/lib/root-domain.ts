/**
 * Root domain for multi-tenant routing (no protocol).
 * Examples: `localhost:3000`, `sipfest.example.com`
 */
export function getRootDomain(): string {
  return (
    process.env.NEXT_PUBLIC_ROOT_DOMAIN?.trim() ?? "localhost:3000"
  ).toLowerCase();
}

export function rootHostname(): string {
  return getRootDomain().split(":")[0] ?? "localhost";
}

/**
 * Host header may include port (e.g. localhost:3000).
 */
export function hostnameOnly(host: string): string {
  return host.split(":")[0]?.toLowerCase() ?? "";
}

export const RESERVED_SUBDOMAINS = new Set(["www", "api", "admin"]);

export function getProtocol(): "http" | "https" {
  return rootHostname().includes("localhost") ? "http" : "https";
}

/** Absolute origin for the apex site (e.g. `https://sipfest.example.com`). */
export function apexOrigin(): string {
  const root = getRootDomain();
  const protocol = getProtocol();
  return `${protocol}://${root}`;
}

/** Absolute origin for an event subdomain (e.g. `http://yvrhcf2026.localhost:3000`). */
export function eventSiteOrigin(slug: string): string {
  const root = getRootDomain();
  const protocol = getProtocol();
  return `${protocol}://${slug}.${root}`;
}

/**
 * Returns the first subdomain label if `host` is a direct child of the configured root domain.
 * `yvrhcf2026.localhost` + root `localhost` → `yvrhcf2026`
 * Apex / www → `null`
 */
export function getSubdomainFromHost(host: string): string | null {
  const root = getRootDomain();
  const rootHost = hostnameOnly(root);
  const h = hostnameOnly(host);

  if (h === rootHost || h === `www.${rootHost}`) {
    return null;
  }

  const suffix = `.${rootHost}`;
  if (!h.endsWith(suffix)) {
    return null;
  }

  const sub = h.slice(0, -suffix.length);
  if (!sub || sub.includes(".")) {
    return null;
  }

  if (RESERVED_SUBDOMAINS.has(sub)) {
    return null;
  }

  return sub;
}
