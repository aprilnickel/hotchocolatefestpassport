import {
  getProtocol,
  getRootDomain,
  hostnameOnly,
  RESERVED_SUBDOMAINS,
} from "@/lib/root-domain";

function isTrustedHostname(hostname: string): boolean {
  const rootHost = hostnameOnly(getRootDomain());
  const h = hostnameOnly(hostname);

  if (h === rootHost || h === `www.${rootHost}`) {
    return true;
  }

  const suffix = `.${rootHost}`;
  if (!h.endsWith(suffix)) {
    return false;
  }

  const sub = h.slice(0, -suffix.length);
  if (!sub || sub.includes(".")) {
    return false;
  }

  return !RESERVED_SUBDOMAINS.has(sub);
}

/**
 * Returns a normalized absolute URL if `raw` is a safe post-login destination
 * (apex or event subdomain of this app). Rejects external and open redirects.
 */
export function validateReturnTo(raw: string | null | undefined): string | null {
  if (!raw?.trim()) return null;

  try {
    const url = new URL(raw.trim());
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return null;
    }
    if (url.username || url.password) {
      return null;
    }
    if (!isTrustedHostname(url.hostname)) {
      return null;
    }
    if (url.pathname.startsWith("/sign-in")) {
      return null;
    }

    url.hash = "";
    return url.toString();
  } catch {
    return null;
  }
}

/** Build the current request URL from forwarding headers and a pathname. */
export function buildRequestUrl(
  headersList: Headers,
  pathname: string
): string | null {
  const host = headersList.get("x-forwarded-host") ?? headersList.get("host");
  if (!host) return null;

  const hostOnly = host.split(",")[0]?.trim();
  if (!hostOnly) return null;

  const protoHeader = headersList.get("x-forwarded-proto");
  const proto =
    protoHeader?.split(",")[0]?.trim() ??
    (hostnameOnly(hostOnly).includes("localhost") ? "http" : "https");

  const path = pathname.startsWith("/") ? pathname : `/${pathname}`;

  return `${proto}://${hostOnly}${path}`;
}

/**
 * Relative redirect target for `redirect()` when auth is required.
 * On an event subdomain, middleware rewrites `/sign-in` to the shared sign-in page
 * with a validated `returnTo` query (still same host in the address bar).
 */
export function signInRedirectPath(
  headersList: Headers,
  pathname: string
): string {
  const requestUrl = buildRequestUrl(headersList, pathname);
  const returnTo = requestUrl ? validateReturnTo(requestUrl) : null;

  if (!returnTo) {
    return "/sign-in";
  }

  return `/sign-in?returnTo=${encodeURIComponent(returnTo)}`;
}

/**
 * Resolve returnTo for tenant /sign-in (rewrite + query param).
 */
export function resolveReturnToForSignInRedirect(
  request: {
    nextUrl: URL;
    headers: Headers;
  },
  eventSlug: string
): string {
  const fromQuery = validateReturnTo(
    request.nextUrl.searchParams.get("returnTo")
  );
  if (fromQuery) return fromQuery;

  const referer = request.headers.get("referer");
  if (referer) {
    const fromReferer = validateReturnTo(referer);
    if (fromReferer) return fromReferer;
  }

  const proto = getProtocol();
  const root = getRootDomain();
  return `${proto}://${eventSlug}.${root}/`;
}
