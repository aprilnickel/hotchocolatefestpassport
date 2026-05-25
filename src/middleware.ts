import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getSubdomainFromHost } from "@/lib/root-domain";
import { resolveReturnToForSignInRedirect } from "@/lib/return-to";

function shouldSkipRewrite(pathname: string): boolean {
  if (pathname.startsWith("/api") || pathname.startsWith("/_next")) {
    return true;
  }
  if (
    pathname.includes(".") &&
    (pathname.endsWith(".ico") ||
      pathname.endsWith(".png") ||
      pathname.endsWith(".jpg") ||
      pathname.endsWith(".jpeg") ||
      pathname.endsWith(".svg") ||
      pathname.endsWith(".webp"))
  ) {
    return true;
  }
  return false;
}

export function middleware(request: NextRequest) {
  const host = request.headers.get("host") ?? "";
  const subdomain = getSubdomainFromHost(host);
  const { pathname } = request.nextUrl;
  
  /**
   * Tenant /sign-in: rewrite to the app /sign-in route — do NOT 302 to apex.
   * A cross-origin redirect breaks Next.js client navigations: RSC requests follow
   * the redirect but the router may keep issuing requests with the original Host,
   * causing an infinite redirect loop. Rewriting serves the same page in-process.
   */
  if (subdomain && pathname.startsWith("/sign-in")) {
    const returnTo = resolveReturnToForSignInRedirect(request, subdomain);
    const signInUrl = request.nextUrl.clone();
    signInUrl.pathname = "/sign-in";
    signInUrl.search = "";
    signInUrl.searchParams.set("returnTo", returnTo);
    const error = request.nextUrl.searchParams.get("error");
    if (error) {
      signInUrl.searchParams.set("error", error);
    }
    return NextResponse.rewrite(signInUrl);
  }

  if (!subdomain) {
    return NextResponse.next();
  }

  if (shouldSkipRewrite(pathname)) {
    return NextResponse.next();
  }

  const segments = pathname.split("/").filter(Boolean);
  if (segments[0] === subdomain) {
    return NextResponse.next();
  }

  const url = request.nextUrl.clone();
  url.pathname = `/events/${subdomain}${pathname === "/" ? "" : pathname}`;

  return NextResponse.rewrite(url);
}

export const config = {
  matcher: [
    /*
     * Match all pathnames except Next internals (narrow matcher still runs middleware for pages).
     */
    "/((?!_next/static|_next/image|favicon.ico|robots.txt).*)",
  ],
};
