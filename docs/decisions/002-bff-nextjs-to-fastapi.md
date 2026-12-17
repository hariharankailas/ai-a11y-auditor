# ADR-002 · The browser talks only to Next.js; Next.js calls FastAPI (Backend-for-Frontend)

**Date:** 16 Dec 2026 · **Status:** accepted · **Week:** 2

## Context

The app has two services: Next.js (UI) and FastAPI (audit engine). We had to decide how the browser reaches FastAPI. Browsers block cross-origin reads unless the server enables CORS. CORS protects users, not servers: scripts and `curl` ignore it.

## Decision

The browser calls only the Next.js origin. Next.js server code (server components, server actions, route handlers) calls FastAPI. The FastAPI URL lives in a server-only env var (`API_URL`).

## Alternatives considered

1. **The browser calls FastAPI directly, with CORS.** This is the Stripe.js / Supabase model. It fits APIs that are public products built to be called from browsers. Ours isn't, and FastAPI would become a second public front door to protect.
2. **One domain, with a proxy routing `/api/*` to FastAPI** (a Next.js rewrite, or an edge rule on Fastly, Cloudflare or CloudFront). No CORS and little code, but it's a pass-through with no place to validate or shape requests.
3. **No FastAPI.** Already ruled out in ADR-001 (Chromium on serverless).

## Trade-offs accepted

- **One front door.** The SSRF guard, rate limit, CSP and input validation all sit in one place. No CORS config.
- **More code.** Each call needs a server-side handler in Next.js, and there's one extra network hop (a few milliseconds).
- **The Next.js server waits for each audit** (up to the 30 s timeout).
- **FastAPI still has a public URL on its host.** Hiding it is not security. Week 4: Next.js sends a shared secret header that FastAPI checks, or the two talk over private networking if the host has it.

## What would change my mind

- The frontend host's function time limit is shorter than the audit timeout. Then switch to the browser calling FastAPI directly, with CORS.
- We put a CDN (Fastly or Cloudflare) in front of everything. Then path-based routing at the edge could replace the Next.js layer.
