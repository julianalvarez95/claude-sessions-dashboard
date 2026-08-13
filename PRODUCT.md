# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: outside evaluators encountering this as a portfolio artifact — recruiters, hiring managers, and other developers/PMs assessing Julián Álvarez's product thinking and AI-native development skill, most likely via the deployed app, README, or repo walkthrough.

Secondary: Julián himself (and any other Claude Code user) running it locally against their own `~/.claude/projects/` sessions to understand their real AI-assisted work patterns — which projects consume the most budget, productivity rhythms, momentum loss, and token trends over time.

## Product Purpose

Parses local Claude Code `.jsonl` session files into visual analytics — activity heatmap, project treemap, bubble chart, session cards, and an auto-generated weekly summary — so a portfolio visitor can immediately grasp the product's craft and thinking, and so any Claude Code user can point it at their own sessions and get genuine insight into their AI usage within seconds, with zero setup.

Success is dual: a portfolio viewer understands the product/technical quality on sight, and a real user gets a correct, useful read on their own session data without configuring anything.

## Positioning

Local-first, zero-friction: no cloud dependency, no auth, no API key, no account. The entire pipeline (parse → aggregate → classify → serve) runs server-side per request against files already on disk, auto-discovering `~/.claude/projects/`. The thing a cloud-backed or upload-based competitor could not truthfully copy is that it works instantly on the user's real, private data with nothing to configure.

## Operating Context

- Run via `npm run dev`; opens at `localhost:3000`.
- Data source: auto-discovered `~/.claude/projects/`, or a custom path via `CLAUDE_SESSIONS_PATH` in `.env.local`.
- Falls back automatically to a deterministic mock dataset (7 projects × 90 days) when no real sessions are found, or on demand via the Mock toggle / `?source=mock`.
- Viewed two ways: live/interactive (portfolio visitors, real users), and as static README narrative/screenshots for those who don't run it.

## Capabilities and Constraints

- No database, no API key, no cloud service — hard constraint, not just current implementation.
- Two REST endpoints: `GET /api/sessions` (parse + aggregate), `GET /api/summary` (weekly Markdown).
- Real/Mock data toggle must be preserved; mock dataset is deterministic (7 projects × 90 days), not randomized.
- Privacy toggle hides prompt content and persists the choice in `localStorage`.
- Project status terminology: **active / inactive / abandoned**, inferred from recency signals.
- Stack: Next.js 16 (App Router), TypeScript (strict), Tailwind v4, D3.js for charts, shadcn/ui primitives, Vitest for parser/aggregation tests.
- Build is expected to hold zero TypeScript errors.

## Brand Commitments

- Name: **Claude Sessions Dashboard**.
- Author identity: Julián Álvarez, Technical AI PM (github.com/julianalvarez95) — this attribution is a binding part of the portfolio framing, not incidental.
- Established voice: confident, portfolio-storytelling tone (per the current README), pitched at technical/product-literate readers.

## Evidence on Hand

- Real evidence is the live data itself: a visitor's or the author's own `~/.claude/projects/` sessions, parsed fresh per request. This is genuine, not fabricated, and future work should keep it presented as such (not staged as a "sample").
- The mock dataset is explicitly labeled as a demo fallback, not real testimonials or case studies.
- No customer testimonials, pricing, press mentions, or benchmarks exist. Do not fabricate any.

## Product Principles

1. Zero friction over configurability — no setup step should exist that a working default couldn't cover.
2. Real data is the star — when real session data is present, the UI should make that legible, not blur it with the demo dataset's polish.
3. Craft is the pitch — since the product itself is the portfolio evidence, technical and visual rigor in the UI carries as much weight as any feature.
4. Privacy-respecting by default — prompt content can be sensitive; never assume it should be visible without the explicit toggle.
