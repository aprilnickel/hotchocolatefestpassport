import type { BetterAuthPlugin } from "better-auth";
import { symmetricEncrypt } from "better-auth/crypto";
import { oAuthProxy } from "better-auth/plugins";
import { createAuthMiddleware } from "@better-auth/core/api";
import { parseSetCookieHeader } from "better-auth/cookies";

type OAuthProxyOptions = NonNullable<Parameters<typeof oAuthProxy>[0]>;

function stripTrailingSlash(url: string): string {
  return url.replace(/\/+$/, "");
}

function requestHost(ctx: { request?: Request }): string {
  const raw =
    ctx.request?.headers.get("x-forwarded-host") ??
    ctx.request?.headers.get("host") ??
    "";
  return raw.split(",")[0]?.trim() ?? "";
}

function isTenantOAuthRequest(
  ctx: { request?: Request },
  productionURL: string | undefined
): boolean {
  if (!productionURL) return false;
  const host = requestHost(ctx);
  if (!host) return false;
  try {
    return new URL(productionURL).host !== host;
  } catch {
    return false;
  }
}

function resolveRequestOrigin(ctx: { request?: Request }): string {
  const host = requestHost(ctx);
  const proto =
    ctx.request?.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ??
    "http";
  if (host) return `${proto}://${host}`;
  try {
    return new URL(ctx.request?.url ?? "http://localhost").origin;
  } catch {
    return "http://localhost:3000";
  }
}

function isSocialSignInPath(path: string | undefined): boolean {
  return (
    !!path &&
    (path.includes("/sign-in/social") || path.includes("/sign-in/oauth2"))
  );
}

function isOAuthCallbackPath(path: string | undefined): boolean {
  return !!path && path.includes("/callback/");
}

/**
 * oauth-proxy's checkSkipProxy uses `request.url`, which often resolves to the
 * apex origin behind Next.js. Use the Host header so tenant sign-in still
 * routes through /oauth-proxy-callback on the event subdomain.
 */
export function oAuthProxyWithBasePath(
  opts?: OAuthProxyOptions
): BetterAuthPlugin {
  const plugin = oAuthProxy(opts);
  const productionURL =
    opts?.productionURL ?? process.env.BETTER_AUTH_URL ?? "";

  const [beforeSignIn, beforeCallback] = plugin.hooks?.before ?? [];
  const [afterSignIn, afterCallback] = plugin.hooks?.after ?? [];

  const tenantBeforeSignIn = createAuthMiddleware(async (ctx) => {
    if (!isTenantOAuthRequest(ctx, productionURL)) return;

    const currentOrigin = resolveRequestOrigin(ctx);
    const originalCallbackURL = ctx.body?.callbackURL || ctx.context.baseURL;
    const productionBaseURL = `${stripTrailingSlash(productionURL)}${ctx.context.options.basePath || "/api/auth"}`;
    ctx.context.baseURL = productionBaseURL;
    const newCallbackURL = `${stripTrailingSlash(currentOrigin)}${ctx.context.options.basePath || "/api/auth"}/oauth-proxy-callback?callbackURL=${encodeURIComponent(String(originalCallbackURL))}`;
    if (!ctx.body) return;
    ctx.body.callbackURL = newCallbackURL;
  });

  const tenantAfterSignIn = createAuthMiddleware(async (ctx) => {
    if (!isTenantOAuthRequest(ctx, productionURL)) return;

    const signInResponse = ctx.context.returned;
    if (
      !signInResponse ||
      typeof signInResponse !== "object" ||
      !("url" in signInResponse)
    ) {
      return;
    }
    const { url: providerURL } = signInResponse;
    if (typeof providerURL !== "string") return;

    const oauthURL = new URL(providerURL);
    const originalState = oauthURL.searchParams.get("state");
    if (!originalState) return;

    let stateCookieValue: string | undefined;
    if (ctx.context.oauthConfig.storeStateStrategy === "cookie") {
      const setCookieHeader = ctx.context.responseHeaders?.get("set-cookie");
      if (setCookieHeader) {
        const parsedCookies = parseSetCookieHeader(setCookieHeader);
        const stateCookie = ctx.context.createAuthCookie("oauth_state");
        stateCookieValue = parsedCookies.get(stateCookie.name)?.value;
      }
    } else {
      const verification =
        await ctx.context.internalAdapter.findVerificationValue(originalState);
      if (verification) {
        stateCookieValue = await symmetricEncrypt({
          key: opts?.secret ?? ctx.context.secretConfig,
          data: verification.value,
        });
      }
    }

    if (!stateCookieValue) {
      ctx.context.logger.warn("No OAuth state cookie value found");
      return;
    }

    const statePackage = {
      state: originalState,
      stateCookie: stateCookieValue,
      isOAuthProxy: true,
    };
    const encryptedPackage = await symmetricEncrypt({
      key: opts?.secret ?? ctx.context.secretConfig,
      data: JSON.stringify(statePackage),
    });
    oauthURL.searchParams.set("state", encryptedPackage);
    ctx.context.returned = {
      ...signInResponse,
      url: oauthURL.toString(),
    };
  });

  return {
    ...plugin,
    id: "oauth-proxy-basepath",
    hooks: {
      before: [
        {
          matcher: (ctx) => isSocialSignInPath(ctx.path),
          handler: tenantBeforeSignIn,
        },
        {
          matcher: (ctx) => isOAuthCallbackPath(ctx.path),
          handler: beforeCallback?.handler ?? createAuthMiddleware(async () => {}),
        },
      ],
      after: [
        {
          matcher: (ctx) => isSocialSignInPath(ctx.path),
          handler: tenantAfterSignIn,
        },
        {
          matcher: (ctx) => isOAuthCallbackPath(ctx.path),
          handler: afterCallback?.handler ?? createAuthMiddleware(async () => {}),
        },
      ],
    },
  };
}
