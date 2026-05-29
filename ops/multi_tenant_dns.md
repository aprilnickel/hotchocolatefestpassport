# Multi-tenant DNS and TLS (self-hosted)

Each festival is served on its own subdomain, for example `yvrhcf2026.yourdomain.com`. The app is a single Next.js deployment; middleware reads the `Host` header and routes internally to `/<eventSlug>/...`.

## DNS

1. Point the apex `A` / `AAAA` (or `CNAME`) at your reverse proxy or load balancer.
2. Add a **wildcard** record so all tenant hosts resolve the same way:
   - `*.yourdomain.com` → same target as apex (often `A` to the proxy IP).

## Reverse proxy

The proxy must forward the original `Host` header unchanged so Next.js can detect the subdomain.

### Caddy (wildcard TLS)

If Caddy terminates TLS on your server, a minimal snippet:

```caddyfile
*.yourdomain.com {
    reverse_proxy localhost:3000
}
yourdomain.com {
    reverse_proxy localhost:3000
}
```

(Let Caddy obtain a wildcard certificate via your DNS provider’s ACME DNS challenge, or terminate TLS upstream.)

### nginx

Use a `server_name` with wildcard and `proxy_set_header Host $host;` (default in many configs). Ensure TLS covers `*.yourdomain.com`.

## Environment

Set `NEXT_PUBLIC_ROOT_DOMAIN` to the apex host **without** scheme, including port in local dev, e.g. `localhost:3000` or `sipfest.example.com`.

For shared sign-in across subdomains in production, set `AUTH_COOKIE_DOMAIN` to your registrable domain with a leading dot (e.g. `.yourdomain.com`). Local dev often uses `AUTH_COOKIE_DOMAIN=localhost`.

## Local development

Use `http://<eventSlug>.localhost:3000` (e.g. `http://yvrhcf2026.localhost:3000`). Resolvers typically map `*.localhost` to loopback without editing hosts files.
