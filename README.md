# Claude Sessions Dashboard

A local-first dashboard that reads Claude Code session files (`.jsonl`) from disk, computes activity metrics, and visualizes them. No database, no auth, no cloud sync.

## Setup

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment Variables

Create `.env.local` (already provided):

```
CLAUDE_SESSIONS_PATH=   # blank = default ~/.claude/projects/
```

Set `CLAUDE_SESSIONS_PATH` to point to any directory containing `.jsonl` session files.

## Modes

- **Real** — reads from `~/.claude/projects/` (or `CLAUDE_SESSIONS_PATH`). Auto-falls back to mock if empty.
- **Mock** — deterministic dataset of 7 projects × 90 days. Toggle with the Real/Mock button or `?source=mock`.

## Features

- Activity heatmap (last 90 days)
- Project treemap colored by status (active / inactive / abandoned)
- 3D terrain map (falls back to 2D bar chart if WebGL unavailable)
- Weekly Markdown summary with copy button
- Session cards with expandable prompts
- Privacy toggle — hide prompts (stored in `localStorage`)

## Tests

```bash
npm run test
```

## Build

```bash
npm run build
```

## File Structure

```
src/
  app/
    page.tsx              # Main dashboard
    api/sessions/         # GET /api/sessions
    api/summary/          # GET /api/summary
  components/             # All UI components
  lib/
    types.ts              # Shared TypeScript types
    parser.ts             # JSONL parser
    aggregations.ts       # Data aggregations
    mock-data.ts          # Deterministic mock dataset
    cache.ts              # In-memory memoization
    summary.ts            # Weekly summary generator
    project-classifier.ts # Path → project metadata
    utils.ts              # Formatting helpers
  hooks/
    useSessions.ts        # Data fetching hook
```
