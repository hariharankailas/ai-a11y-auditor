# ADR-003 · Hosting: Vercel (web), Railway (API + Chromium), Neon (Postgres)

**Date:** 17 Dec 2026 · **Status:** accepted for December; revisit in January · **Week:** 3
**Prices and limits checked:** 17 Dec 2026. Re-check before anything costs money.

## Context

We need hosting by 31 Dec for three parts: the Next.js UI, the FastAPI service running headless Chromium (estimated to need about 1 GB of RAM, to be measured by performance tracking), and Postgres 19. We're a week behind, so speed to a live URL matters most.

## Decision

- **Web: Vercel Hobby.** Functions get 300 s by default, which is well above our 30 s audit timeout, so ADR-002 (BFF) holds.
- **API: Railway, on the 30-day trial** (1 GB RAM, 2 vCPU, one-time $5 credit). Deployed from `api/` in the monorepo.
- **Database: Neon Free.** Postgres 19 is supported, with 1 GB per project and scale-to-zero after 5 minutes idle. Kept separate from Railway so the data outlives the trial.

## Alternatives considered

1. **Google Cloud Run.** Free tier of 240k vCPU-s and 450k GiB-s a month, memory up to 32 GiB, requests up to 60 min. Better long-term and a more transferable skill, but slower to set up this weekend.
2. **Render Free.** Spins down after 15 min idle and takes about 1 min to wake, which would blow our audit timeout. The free Postgres expires after 30 days.
3. **Fly.io Free plan.** $5 of usage a month, then automatic pay-as-you-go, so a surprise bill is possible. RAM is not stated.

## Trade-offs accepted

- **Fastest path to live.** GitHub deploys on all three, and none needs a credit card in December.
- **Three providers, three dashboards, three sets of secrets.** Vercel and Railway can't share a private network, so the Week 4 API lock is a shared secret header.
- **After the trial, Railway's free plan drops to 0.5 GB and sleeps when idle.** It's probably too small for Chromium, so it means Hobby at $5/month or a move.
- **Vercel Hobby is for personal, non-commercial use only.** If C&T adopts the tool, it needs Pro.
- **Neon's first query after idle has a cold start.**

## What would change my mind

- Measured peak memory stays well under 0.5 GB. Railway's Free plan might then do.
- I want it free long-term, or the trial ends before January is planned. Then move the API to Cloud Run; the Dockerfile carries over.
