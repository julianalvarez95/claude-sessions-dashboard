---
name: Claude Sessions Dashboard
description: A dense, green-on-black monitoring console for AI coding session analytics
colors:
  signal-green: "#22c55e"
  void-black: "#030712"
  panel: "#111827"
  surface-control: "#1f2937"
  border: "#374151"
  text-secondary: "#d1d5db"
  text-muted: "#6b7280"
  foreground: "#f9fafb"
  caution-amber: "#eab308"
  dormant-gray: "#6b7280"
  mock-blue: "#1d4ed8"
  privacy-orange: "#ea580c"
  destructive-red: "#ef4444"
typography:
  headline:
    fontFamily: "system-ui, -apple-system, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "normal"
  title:
    fontFamily: "system-ui, -apple-system, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "normal"
  body:
    fontFamily: "system-ui, -apple-system, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "normal"
  label:
    fontFamily: "system-ui, -apple-system, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0.05em"
  mono:
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: "normal"
rounded:
  sm: "0.25rem"
  md: "0.375rem"
  lg: "0.5rem"
  full: "9999px"
spacing:
  xs: "0.5rem"
  sm: "0.75rem"
  md: "1rem"
  lg: "1.5rem"
  xl: "2rem"
components:
  button-primary:
    backgroundColor: "{colors.signal-green}"
    textColor: "{colors.void-black}"
    rounded: "{rounded.md}"
    padding: "0.5rem 1rem"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.text-secondary}"
    rounded: "{rounded.md}"
    padding: "0.5rem 1rem"
  surface-panel:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.lg}"
    padding: "{spacing.md}"
  input-field:
    backgroundColor: "{colors.surface-control}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.sm}"
    padding: "0.25rem 0.5rem"
---

# Design System: Claude Sessions Dashboard

## Overview

**Creative North Star: "The Command Center"**

This is a monitoring console, not a marketing surface — built for someone watching signals across dozens of AI coding sessions at once. Void Black anchors every screen; a single reserved accent, Signal Green, marks whatever is real, active, or actionable right now. Everything else lives on a tight grayscale ramp, layered by tone rather than shadow, so the eye reads depth the way it reads a terminal or an ops dashboard: darkest at rest, lighter as it approaches something to act on.

The voice is dense, technical, and no-nonsense. Information density beats whitespace; a screen that shows five KPIs, a heatmap, a treemap, a bubble chart, and a session list at once is doing its job, not overcrowding it. This explicitly rejects the bright, airy, illustration-heavy gloss of consumer SaaS marketing pages — nothing here should ever look like it's trying to sell something. It should look like it's *reporting* something.

Because the product itself doubles as portfolio evidence, craft shows up in restraint and consistency rather than ornament: the same status vocabulary, the same panel wrapper, the same border-driven depth model, repeated exactly everywhere it applies. The rigor is the pitch.

**Key Characteristics:**
- Void-black base with a strict grayscale layering system — no shadows carry depth.
- One reserved accent (Signal Green) for "real" and "active"; every other color is a deliberate, narrow-scoped exception.
- A fixed three-color status vocabulary (green/amber/gray) reused identically across every chart, badge, and legend.
- Dense, utilitarian components — built for scanning many data points fast, not for lingering on any one control.

## Colors

Almost entirely grayscale, with color spent only where it's semantically load-bearing: status, mode, and one privacy affordance.

### Primary
- **Signal Green** (#22c55e): Reserved for "real signal" — the Real data-source toggle, active-project status everywhere it appears (badges, treemap, bubble chart), primary buttons, and focus rings on inputs. Never used decoratively.

### Secondary
- **Caution Amber** (#eab308): Inactive-project status, and reused identically for the system's own warning banners (parse errors, corrupted files) — the same "pay attention" role in both contexts.
- **Mock Blue** (#1d4ed8): Exclusively the Mock data-source toggle. The one color in the system whose entire job is to say "this is not real data."
- **Privacy Orange** (#ea580c): Exclusively the "prompts hidden" privacy toggle in its active state. A second color would blur two different affordances (mode vs. privacy) into one.

### Tertiary
- **Destructive Red** (#ef4444): Reserved in the token system (shadcn `destructive` variant, error-boundary text) but lightly used in the current implementation — treat as available for genuine failure states, not general emphasis.

### Neutral
- **Void Black** (#030712): Page background. The darkest point in the system; nothing sits darker.
- **Panel** (#111827): The resting surface for every card, chart wrapper, and KPI tile — one step up from Void Black.
- **Surface Control** (#1f2937): Interactive surfaces at rest — inputs, selects, inactive toggle segments, tooltip backgrounds.
- **Border** (#374151): Default separator between panels and their background; the primary depth cue in a system with no shadows.
- **Dormant Gray** (#6b7280): Abandoned-project status color. Numerically identical to Text Muted but tracked as its own token because it plays a distinct semantic role (status, not text).
- **Text Muted** (#6b7280): Secondary metadata — timestamps, counts, axis labels, disabled-feeling copy.
- **Text Secondary** (#d1d5db): Body copy that needs to read clearly but isn't the primary value — prompt excerpts, prose in the weekly summary.
- **Foreground** (#f9fafb): Primary text and the loudest data values (KPI numbers, headings).

### Named Rules
**The Status Trio Rule.** Every status indicator — badges, chart fills, legends, filters — uses exactly `#22c55e` / `#eab308` / `#6b7280` for active / inactive / abandoned, with zero exceptions and zero new status colors. A user who learns the trio once should never have to relearn it in a different component.

**The One Signal Rule.** Signal Green marks exactly one thing: "this is real and active." It never appears as pure decoration — every instance is either the Real-mode toggle, an active-status indicator, a primary action, or a focus ring.

## Typography

**Body Font:** system-ui, -apple-system, sans-serif (no custom webfont loaded)
**Label/Mono Font:** ui-monospace, SFMono-Regular, Menlo, Consolas, monospace — session IDs only

**Character:** Purely functional. The system leans on weight and size contrast within a single native font stack rather than a display/body pairing — there is no headline moment distinct from the data itself; the biggest, boldest text on screen is a KPI number.

### Hierarchy
- **Headline** (700, 1.5rem/24px, 1.2 line-height): Page title and KPI values — the numbers the console exists to surface.
- **Title** (600, 0.875rem/14px, 1.25 line-height): Section headers within panels ("Activity — last 90 days", "Projects by Token Usage").
- **Body** (400, 0.875rem/14px, 1.6 line-height): Prompt excerpts, weekly-summary prose, general copy.
- **Label** (500, 0.75rem/12px, 1.4 line-height, 0.05em tracking): KPI labels (uppercase), filter labels, chart axis text.
- **Mono** (400, 0.75rem/12px): Session IDs and other literal identifiers — the one place monospace signals "this is raw data, not prose."

### Named Rules
**The No-Display-Type Rule.** There is no larger type step than Headline. A future hero or marketing surface should not inherit this system's scale as-is — Command Center typography tops out at "biggest number on the console," not "biggest headline on a page."

## Layout

Single-column, full-bleed dashboard: `main` runs edge-to-edge with `1rem` padding on mobile, expanding to `2rem` at the `md` breakpoint (768px) — the system's only responsive breakpoint currently in use. Sections stack vertically with a consistent `1.5rem` rhythm between them (`mb-6`).

The KPI row is the one grid: 2 columns on mobile, 5 on `md+`, `0.75rem` gaps. Everything else (charts, filters, session grid) is a single flowing column of full-width panels. Filters render as a wrapping flex row so controls reflow rather than scroll on narrow viewports.

Density is deliberate: panel internal padding is a consistent `1rem` regardless of panel size, and controls (buttons, inputs, toggle segments) use tight padding (`0.5rem 1rem` or less) rather than generous touch-friendly spacing — this is a console meant to be scanned, not a form meant to be filled out slowly.

## Elevation & Depth

Flat by default. Depth is conveyed entirely by layering grayscale surfaces against Void Black — Panel, then Surface Control, then Border — never by box-shadow. shadcn's default `shadow-sm` ships on the base `Card` primitive but reads as invisible against the near-black background, so it carries no actual depth signal in practice. Interactive state is communicated the same way: a session card's hover state is a border-color shift (Border → Dormant Gray), not a lift or shadow.

The single exception is anything that floats above the page layout — chart tooltips. Those get a visible `shadow-lg` because they're the one element genuinely detached from the surface below them.

### Shadow Vocabulary
- **Floating overlay** (`box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)` — Tailwind `shadow-lg`): Chart tooltips only.

### Named Rules
**The Flat-By-Default Rule.** Surfaces are flat at rest. Box-shadow is reserved for elements that float above the page (tooltips) and never appears on a resting card, panel, or button.

## Shapes

Corners are moderate and consistent, never sharp and never pill-heavy except where a shape is semantically circular. Panels and cards use `0.5rem` (`rounded-lg`, matching the system `--radius`); buttons, inputs, and the segmented source-toggle use `0.375rem` (`rounded-md`); small chips — status badges, D3 rect corners in the heatmap and treemap — use `0.25rem` (`rounded-sm`/bare `rounded`). Fully circular (`rounded-full`) is reserved for the bubble-chart marks and status-legend dots, where roundness itself is the data encoding (a real circle, not a stylistic pill).

Borders, not shadows, do the structural work: nearly every panel, card, input, and badge carries a `1px` border in the Border or a status color, since that border is often the *only* signal separating one surface from the one behind it.

## Components

Buttons, cards, and inputs are utilitarian and dense: small targets, tight padding, minimal ornament — built for scanning many data points fast, not for lingering on any one control.

### Buttons
- **Shape:** `0.375rem` radius (`rounded-md`).
- **Primary:** Signal Green background, Void-Black text, `0.5rem 1rem` padding (shadcn default size). Used for the highest-commitment actions (e.g. "Load mock data").
- **Outline / Ghost:** Transparent background, Border-color outline, Text Secondary label; hovers to Surface Control background. Used for lower-commitment actions (Reset filters).
- **Hover / Focus:** Hover lightens/darkens the fill by ~10% opacity shift (`/90`, `/80`); focus adds a `2px` Signal-Green ring offset from the background — no other component in the system uses a visible focus ring, so this is button-specific.

### Chips / Badges (status)
- **Style:** Pill-shaped (`rounded` small radius, not full), each status a translucent tint of its trio color over a matching-hue border (e.g. active: green-tinted fill, green border, green-300 text).
- **State:** No interactive states — these are read-only status labels, not filters or toggles.

### Cards / Panels
- **Corner Style:** `0.5rem` radius.
- **Background:** Panel (#111827).
- **Shadow Strategy:** None at rest (see Elevation & Depth).
- **Border:** `1px` Border color at rest; session cards shift to Dormant Gray on hover as the only interactive cue.
- **Internal Padding:** `1rem`, uniformly, regardless of panel content or size.

### Inputs / Fields
- **Style:** Surface-Control background, `1px` Border, `0.25rem` radius, `0.75rem` text.
- **Focus:** Border color shifts to Signal Green — no glow, no ring, just a color swap. Consistent with the system's "no shadow, no glow" depth model.
- **Error / Disabled:** No distinct visual language established yet; do not invent one without a real error/disabled state to design against.

### Navigation / Mode Controls (signature component)
The segmented source toggle (Real / Mock) is the system's clearest instrument-panel moment: two buttons fused into one `rounded-md`, `1px`-bordered pill, with the active segment filled solid (Signal Green for Real, Mock Blue for Mock) and the inactive segment left on Surface Control. The same fused-segment pattern is the template for any future binary-mode control — never render two mode options as separate, unrelated buttons.

## Do's and Don'ts

### Do:
- **Do** reuse the exact Status Trio hex values (`#22c55e` / `#eab308` / `#6b7280`) for every active/inactive/abandoned indicator — badges, chart fills, legends, filters.
- **Do** wrap every chart and data section in the same Surface Panel treatment (Panel background, `1px` Border, `0.5rem` radius, `1rem` padding, `1.5rem` bottom margin) so unrelated sections still read as one system.
- **Do** convey depth and interactive state through grayscale layering and border-color shifts, never through shadow or glow, outside of floating tooltips.
- **Do** reserve Signal Green for "real and active" — Real-mode toggle, active status, primary actions, input focus.

### Don't:
- **Don't** introduce a fourth status color, or reuse an existing accent (Mock Blue, Privacy Orange) for a status meaning it doesn't already carry.
- **Don't** add box-shadow, glassmorphism, or glow to resting cards, panels, or buttons — flat-by-default is load-bearing, not incidental.
- **Don't** load a display/body font pairing or any webfont; the system commits to the native `system-ui` stack.
- **Don't** make prompt content visible by default anywhere new content surfaces it — the privacy toggle convention (hidden unless explicitly shown, persisted in `localStorage`) is a product commitment, not just a UI pattern, and must be honored by any new surface that shows session prompts.
