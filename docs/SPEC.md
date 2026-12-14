# SPEC · Accessibility auditor v1

**Status:** agreed 14 Dec 2026 · living doc, updated as the build teaches us · Owner: Hariharan
**Plan:** `december-plan.md` (the December gate is the acceptance test for this spec)

## One line

Paste a URL and get a plain-English accessibility report: every issue explained, with a suggested fix.

## Who it's for

- **Primary user: a frontend dev at an agency**, checking a page before it goes to the client. The three December test users come from C&T or a friendly agency, so this is who v1 is tested on.
- **Also readable by designers and QA.** Every issue is written in two layers:
  1. **What's wrong and who it affects.** Plain English that anyone on the team can read.
  2. **The fix.** The element (selector + snippet) and the code change. This part is for devs.

## What v1 does

1. The user pastes a public URL.
2. The API checks the URL and refuses internal, private and cloud-metadata addresses (SSRF guard).
3. Playwright loads the page, and axe-core 4.14 runs with explicit tags: `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`.
4. An LLM explains each issue using schema-enforced structured output.
5. The audit and its issues are saved in Postgres.
6. The report is shown on screen.

## Report rules

- Issues are grouped by axe impact: critical, serious, moderate, minor.
- Every issue is labelled with its WCAG version: **2.1 AA, "required now"**, or **2.2 AA, "coming in the EU in 2027"**.
- The top of the report says: **"Automated check, not a full audit."** It also gives the coverage figure (about 57% of WCAG issues, from Deque's study), with the source cited.
- The report never says "compliant".

## Constraints

- One page per audit, and a public URL only.
- The audit runs inside the request, with a hard timeout (start at 30 s and tune it). December has no queue.
- Secrets live in environment variables only. Dependabot is on from the first commit.

## Performance tracking (from the first audit)

The app is a work in progress, so we measure from day one and speed up whatever is slowest.

- **Time per stage.** Every audit records how long each step took: page load, axe run, AI explanations, saving to the database, and the total. The timings are saved with the audit.
- **Memory.** Every audit records peak memory for the API and its headless browser. Chromium is the likely memory hog. The host's memory graph is the second check.
- **Slow audits get reported.** If an audit goes over the target, it's logged as slow, and the report footer shows the timings, so slowness is visible while we build.
- **Starting targets (guesses):** total under 30 s, and memory well under the host's limit. After the first 10 real audits, replace these with measured numbers.
- **Every Friday demo:** name the slowest stage this week, and what we'll do about it.
- **Not in December:** dashboards and monitoring tools (APM, Prometheus). Saved timings and logs are enough until users say otherwise.

## Out of scope for December

Login · crawling multiple pages or whole sites · shareable links and exports (results are saved, so a link is an easy add later) · Jira export · pages behind a login · PDFs · auto-fixing code · overlay widgets · agents · evals · caching · queues

## Stack

| Layer | Pick |
|---|---|
| Frontend | Next.js 16.5.x + React 19.3.x, on Vercel |
| API + checker | FastAPI 0.165.x, Python 3.15 (3.14 if a dependency lags), Playwright + axe-core 4.14 in the same service ([ADR-001](decisions/001-checker-in-fastapi.md)) |
| Database | PostgreSQL 19 (or 18 if the host lags; log it) |
| AI | One LLM API with schema-enforced structured outputs |
| CI | GitHub Actions + Dependabot |

## Open questions

- **Container host for FastAPI** (it has to run Chromium). Decide Saturday, before the first deploy.
- **Which LLM API.** Decide in Week 3.

## How we'll know it's working

- The December gate checklist is fully ticked.
- At least one of the three users says they'd run it again, or fixes an issue because of it.

## Changelog

- **14 Dec 2026:** Spec agreed. Added performance tracking (time per stage, memory, slow-audit reporting).
