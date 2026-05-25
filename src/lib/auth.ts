import { betterAuth } from "better-auth";
import { oAuthProxyWithBasePath } from "@/lib/plugins/oauth-proxy-basepath";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "@/db";
import {
  eventSubdomainOriginPatterns,
  getAuthCookieDomain,
} from "@/lib/auth-cookies";
import {
  apexOrigin,
  getProtocol,
  getRootDomain,
  rootHostname,
} from "@/lib/root-domain";

const baseURL = process.env.BETTER_AUTH_URL ?? "http://localhost:3000";
const cookieDomain = getAuthCookieDomain();
/** Chrome does not share Domain=localhost between *.localhost and localhost. */
const useCrossSubdomainCookies =
  Boolean(cookieDomain) && rootHostname() !== "localhost";

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
  }),
  baseURL,
  basePath: "/api/auth",
  secret: process.env.BETTER_AUTH_SECRET,
  plugins: [
    oAuthProxyWithBasePath({
      // OAuth redirect stays on apex (BETTER_AUTH_URL); session cookie is set
      // on the tenant host via /oauth-proxy-callback (localhost *.localhost gap).
      productionURL: baseURL,
    }),
  ],
  trustedOrigins: async (request) => {
    const origins = new Set<string>();
    origins.add(new URL(baseURL).origin);
    origins.add(apexOrigin());

    for (const pattern of eventSubdomainOriginPatterns()) {
      origins.add(pattern);
    }

    const origin = request?.headers.get("origin");
    if (origin) origins.add(origin);
    const referer = request?.headers.get("referer");
    if (referer) {
      try {
        origins.add(new URL(referer).origin);
      } catch {
        /* ignore */
      }
    }

    const root = getRootDomain();
    const [hostOnly] = root.split(":");
    if (hostOnly) {
      const proto = getProtocol();
      origins.add(`${proto}://${hostOnly}`);
      origins.add(`${proto}://www.${hostOnly}`);
    }

    return [...origins];
  },
  ...(useCrossSubdomainCookies
    ? {
        advanced: {
          crossSubDomainCookies: {
            enabled: true,
            domain: cookieDomain,
          },
        },
      }
    : {}),
  socialProviders: {
    google: {
      clientId: process.env.BETTER_AUTH_GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.BETTER_AUTH_GOOGLE_CLIENT_SECRET as string,
    },
  },
});
