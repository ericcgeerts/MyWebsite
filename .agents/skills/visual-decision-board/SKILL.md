---
name: visual-decision-board
description: >-
  Build a clean, plain-English, photo-rich local HTML decision walkthrough or comparison board
  served on localhost:8765 so the user can visually compare options and copy choices back to chat
  before any live website files are edited.
---

# Visual Decision Board Procedure

Use this skill whenever a roadmap task requires subjective user choices (island selection, hotel tier, splurge tours, day-trip trade-offs, dining style).

## Design Standards (Learned From Prior Iterations)
1. **Plain English Everywhere:** Never drop unexplained foreign or local jargon (e.g., explain what an onsen/kashikiri, head spa, Ukiyo-e print, or KTX/Eurostar open-jaw actually is in 1 crisp sentence).
2. **Real Photos + Clickable Thumbnails:** Every major choice card MUST display verified local photos (use clickable 2–4 photo thumbnail strips when comparing views/vibes so the user sees what each option actually looks like).
3. **Side-by-Side Differentiator Tables:** For close 2-way or 3-way choices, include a scannable comparison table (Actual View, Crowd Size, Driving/Shuttle, True Cost, Honest Trade-Off).
4. **Interactive Sticky Dock + Export:** Include `localStorage` persistence, live budget/match counter, a `Reset` button, and a `Copy Choices for Chat` modal that outputs clean Markdown.
5. **CSS Polish Guardrails:**
   - Topbar links/buttons MUST use `white-space: nowrap; flex-shrink: 0;` so desktop `1280x800` stays on one clean line.
   - All badge/pill text (`+ Add`, `84% Match`) MUST use `white-space: nowrap; flex-shrink: 0;` so pills never wrap awkwardly.
   - Clicking a photo thumbnail MUST call `e.stopPropagation()` so it swaps the preview without toggling card selection.

## Serving & Browser Verification
1. Serve from the local Node static server (`http://127.0.0.1:8765/<route>`) with `Cache-Control: no-cache`.
2. Delegate opening and verifying `http://localhost:8765/<route>` directly to the `browser` subagent (never probe localhost with `curl` first).
3. Verify: HTTP `200`, `0` console errors, `0` broken images, interactive controls & reset work cleanly, and leave the browser parked at the top of the page (or the first open choice).
4. Mark the roadmap task `[NEEDS_USER]` and stop — do NOT touch live `MyWebsite` pages until the user replies with their choices.
