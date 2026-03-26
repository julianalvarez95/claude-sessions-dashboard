# 🧠 Claude Sessions Dashboard

> **Turn your AI coding sessions into actionable insights.**
> A local-first analytics dashboard that reads your Claude Code `.jsonl` session files and transforms raw data into beautiful, interactive visualizations — with zero cloud dependency, zero auth friction, zero latency.

---

## 🎯 The Problem

If you use Claude Code daily, you're generating hundreds of sessions across dozens of projects. But you have no visibility into:

- Which projects are consuming your AI budget most aggressively?
- Are you more productive on Mondays or Thursdays?
- Which projects are quietly going abandoned while you context-switch?
- How does your token usage trend week over week?

**This dashboard answers all of that — from your local files, in seconds.**

---

## ✨ What It Does

| Feature | Description |
|--------|-------------|
| 📅 **Activity Heatmap** | GitHub-style 90-day heatmap. Spot your most and least productive periods at a glance |
| 🗺️ **Project Treemap** | Token usage by project, color-coded by health status (active / inactive / abandoned) |
| 🫧 **Bubble Chart** | Projects plotted by sessions vs. tokens, bubble size = active days. Find your ROI outliers |
| 📝 **Weekly Summary** | Auto-generated Markdown report with highlights — copy it straight to your standup |
| 🃏 **Session Cards** | Browse every session with expandable prompts, token counts, and timestamps |
| 🔒 **Privacy Toggle** | Hide prompt content with one click. Persisted in `localStorage` |
| 🔄 **Real / Mock Mode** | Instant toggle between your real data and a deterministic 7-project demo dataset |

---

## 🏗️ Architecture at a Glance

```
No database. No API key. No cloud.
Just: ~/.claude/projects/ → parser → aggregations → UI
```

The entire data pipeline runs server-side on each request:

1. **Parser** — reads `.jsonl` files, extracts messages, usage tokens, timestamps
2. **Aggregator** — computes per-project and per-day summaries with in-memory caching
3. **Classifier** — infers project status (active/inactive/abandoned) from recency signals
4. **API layer** — two clean REST endpoints (`/api/sessions`, `/api/summary`)
5. **UI** — D3-powered visualizations in a Next.js 16 app, fully typed with TypeScript

---

## 🛠️ Tech Stack

| Layer | Choice | Why |
|-------|--------|-----|
| Framework | **Next.js 16** (App Router) | Server components + API routes in one place |
| Language | **TypeScript** (strict) | Full type safety from raw JSONL to UI |
| Styling | **Tailwind v4** | Utility-first, zero runtime CSS |
| Charts | **D3.js** | Maximum control over data-driven visuals |
| UI primitives | **shadcn/ui** | Accessible, unstyled components |
| Testing | **Vitest** | Fast unit tests on parser + aggregation logic |

---

## 🚀 Quick Start

```bash
# 1. Clone and install
git clone https://github.com/julianalvarez95/claude-sessions-dashboard
cd claude-sessions-dashboard
npm install

# 2. Run
npm run dev

# 3. Open
open http://localhost:3000
```

> **No `.env` setup required.** The dashboard auto-discovers sessions from `~/.claude/projects/`.
> If no real sessions are found, it falls back to the mock dataset automatically.

### Optional: custom sessions path

```bash
# .env.local
CLAUDE_SESSIONS_PATH=/path/to/your/sessions
```

---

## 🎮 Demo Mode

Don't have Claude Code sessions yet? Hit the **Mock** toggle on the dashboard.

You'll get a deterministic dataset of **7 projects × 90 days** with varied token patterns, statuses, and session distributions — perfect for exploring every feature without real data.

Or just append `?source=mock` to the URL.

---

## 🧪 Tests & Build

```bash
npm run test    # Vitest unit tests — parser, aggregations, classifiers
npm run build   # Production build — zero TypeScript errors guaranteed
```

---

## 📁 Project Structure

```
src/
├── app/
│   ├── page.tsx                # Dashboard shell + filter state
│   ├── api/sessions/           # GET /api/sessions — parse + aggregate
│   └── api/summary/            # GET /api/summary — weekly Markdown
├── components/
│   ├── ActivityHeatmap.tsx     # D3 90-day heatmap
│   ├── ProjectTreemap.tsx      # D3 token treemap
│   ├── ProjectBubbleChart.tsx  # D3 sessions × tokens scatter chart
│   ├── SessionGrid.tsx         # Session cards with prompt preview
│   ├── FiltersBar.tsx          # Date, project, status filters
│   └── WeeklySummary.tsx       # Auto-generated Markdown summary
└── lib/
    ├── parser.ts               # JSONL → ParsedSession[]
    ├── aggregations.ts         # Sessions → ProjectAggregate[] + DayAggregate[]
    ├── project-classifier.ts   # Status inference from recency
    ├── summary.ts              # Weekly summary generator
    ├── mock-data.ts            # Deterministic demo dataset
    ├── cache.ts                # In-memory memoization
    └── types.ts                # Shared TypeScript types
```

---

## 💡 Why I Built This

I use Claude Code as my primary coding copilot and wanted visibility into my own AI usage patterns — not to track tokens for cost reasons, but to understand **how I work with AI**: which projects benefit most, where I lose momentum, and how my sessions cluster over time.

This project is also a deliberate exercise in **AI-augmented product development**: designed, specified, and shipped with Claude Code as a co-developer. Every component, type, and test was iterated in conversation — making the tooling itself part of the artifact.

---

## 👤 Author

**Julián Álvarez** — Technical AI PM
Building at the intersection of product thinking and AI-native development.

[![GitHub](https://img.shields.io/badge/GitHub-julianalvarez95-181717?style=flat&logo=github)](https://github.com/julianalvarez95)

---

<p align="center">
  <sub>Built with Claude Code · No clouds harmed in the making of this dashboard</sub>
</p>
