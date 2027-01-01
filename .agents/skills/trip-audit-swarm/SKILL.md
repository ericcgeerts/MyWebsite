---
name: trip-audit-swarm
description: >-
  Run a multi-angle real-world travel audit for Japan, Hawaii, South Korea, or Europe
  (closures, 2027 permits/events, non-swimmer & entry constraints, dining, transit flow)
  and consolidate findings into an internal Master KB without touching live site files.
---

# Trip Audit Swarm Procedure

Use this skill when executing an audit task (`T-*-01` or pre-booking re-audit) for any destination (`japan`, `hawaii`, `korea`, `europe`).

## 1. Load Private Traveler Context First
Read `C:\Users\ericc\.gemini\antigravity\scratch\travel-harness\profile.md` (local only — never copy PII into `MyWebsite`). Confirm destination-specific constraints:
- 2 adults in their 20s departing DC-area airports only (`IAD`/`DCA`/`BWI`), nonstop or <=1-stop.
- Non-swimmer water safety & dry-thrill requirements where applicable.
- Dual-passport entry rules (e.g., Japan e-Passport chip, South Korea mandatory K-ETA for non-waiver passports + AAA IDP for Jeju driving, Europe Q2 2027 ETIAS & LHR/CDG tax-dodge rules).

## 2. Parallel Research Angles (6–8 Focused Passes)
Split research into disjoint files under `<scratch>/<dest>-kb/` covering:
1. **Reddit & Real-Traveler Consensus** (most-loved experiences vs. overrated tourist traps).
2. **Social Trends & Viral Reality Checks** (separate genuine gems from 2-hour TikTok lines).
3. **Locals / Expat Picks & Neighborhood Flow** (best areas to stay, late-night dining/bars, hidden gems).
4. **Culinary Audit & Closed-Day Matrix** (verify every restaurant is still open, check exact closed days of week, reservation drop windows, and cash-only traps).
5. **2027 Permits, Events, Weather & Entry Rules** (marathons, festivals, lotteries, national park tickets, seasonal closures, weather risks).
6. **Couple, Non-Swimmer & Keepsake Lens** (dry thrills, private/zero-crowd wellness options, luggage/carry-on rules).
7. **Minute-by-Minute Flow, Transit & Day-of-Week Stress Test** (verify zero closed-day collisions across the entire trip calendar, realistic drive/train times, luggage forwarding/trunk security).

## 3. Consolidate & Separate Objective Fixes from Subjective Choices
Write a single consolidated Master KB (`<dest>-2027-master-kb-and-audit.md`) strictly separating:
- **Objective Real-World Fixes** (closures, wrong hours, broken routing, permit traps, pricing errors — safe to auto-apply once approved).
- **Subjective Trade-Offs** (base hotel vibe, big splurge tours, optional day trips, pacing — MUST route to `visual-decision-board` and mark the roadmap task `[NEEDS_USER]`).

## 4. Strict Boundary
- Do NOT edit any live files in `MyWebsite` during an audit task.
- Append a concise summary to `C:\Users\ericc\.gemini\antigravity\scratch\travel-harness\progress.md` and update `roadmap.md`.
