# ADR-001 · Run Playwright and axe-core inside the FastAPI service

**Date:** 11 Dec 2026 · **Status:** accepted · **Week:** 1

## Context

v1 loads a user's page in a headless browser and runs axe-core on it. axe-core is a JavaScript library. The rest of the backend (URL safety check, LLM call, database writes) is FastAPI. The checker has to live somewhere.

## Decision

Run Playwright for Python inside the FastAPI service. Inject a pinned copy of axe-core 4.14 into the page, then call `axe.run` with explicit WCAG tags. Next.js only renders the UI and calls the API.

## Alternatives considered

1. **A separate Node worker using `@axe-core/playwright`.** axe-core runs natively, but it's a third service to deploy, secure and monitor in a one-month build.
2. **Next.js route handlers running Playwright.** One language, but a headless browser doesn't run well inside Vercel's serverless functions.

## Trade-offs accepted

- **One backend to deploy and secure.** The SSRF guard, browser, LLM call and database all sit behind one boundary.
- **The axe integration is less standard.** Injecting the script from Python is less common than the official Node package, so there are fewer examples when something breaks.
- **The pinned axe-core file is outside npm.** Dependabot won't flag new axe-core versions, so check it as part of the Monday version check.
- **A heavier container.** Chromium makes the image large and audits slow, and audits run inside the request.

## What would change my mind

- Injected axe results differ from the official Node integration on the same page.
- Audits regularly hit the timeout or block the API. A worker would then be needed, and that's a queue, which is January work.
