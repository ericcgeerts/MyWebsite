# Travel Hub Agent Orientation (`MyWebsite`)

This repository hosts the static travel-planning hub deployed to `https://ericconnelly.me` via AWS CodePipeline (`WebsiteAutoDeploy` in `us-east-1`, S3 `ericgeerts.com`, CloudFront `E1E5I1NFEN7PAF`).

## Core Architecture
- **Root HTML pages only** (`travel.html`, `itinerary.html`, `day.html`, `budget.html`, `shopping.html`, `skincare.html`, `japan.html`, `hawaii.html`, `korea.html`, `europe.html`, `alaska.html`, `rio.html`).
- **Editorial Magazine Engine:** `itinerary.html?dest=<slug>` (`explore/itinerary.js`) and dedicated per-day guides `day.html?dest=<slug>&day=<n>` (`explore/day.js`) driven by `explore/<slug>-days.json` and local curated JPEGs in `explore/media/<slug>-days/`.
- **Reference & Budget Data:** `explore/<slug>.json`, `explore/budget-data.json`, `explore/route-maps.json`.
- **Private Local Harness (Machine-Local, Outside Git):** When running on the owner's workstation, read `C:\Users\ericc\.gemini\antigravity\scratch\travel-harness\` (`profile.md`, `roadmap.md`, `progress.md`) for traveler constraints, task queue, and session history.

## Non-Negotiable Guardrails
1. **ZERO PII IN THIS PUBLIC REPO:** Never commit partner first/last names, personal emails, or exact private credit-card point balances into any travel file, JSON, JS, HTML, or skill in this repo. Always write `"Partner"`, `"Traveler 2"`, `"2 Adults"`, or `"Non-Swimmer"`.
2. **Untouched Files:** Never modify `index.html`, `sitemap.xml`, `travel/data.json`, unrelated personal root pages, or `rio.*` unless the active roadmap task explicitly specifies them.
3. **Search Engine Privacy:** Every travel/personal HTML page MUST retain `<meta name="robots" content="noindex">`.
4. **Minimalist Magazine UX:** Do NOT render `Overview`, `Realistic Budgets`, or `Locked-In Choices` clutter on magazine itinerary pages (`itinerary.html?dest=<slug>`) — keep structured reference data in JSON while presenting only Hero + Expanded Interactive Region/Day Map + Day Card Grid.
5. **Dark-Mode Map Contrast:** Every `categories` entry in `explore/<slug>-days.json` MUST use flat string properties (`lightColor`, `darkColor`, `color`) — never nested objects.
6. **Human Approval Gate:** Never alter live trip itineraries on subjective travel choices (island selection, hotels, luau/events, pacing) without first presenting a plain-English visual decision board (`visual-decision-board` skill) and receiving explicit user approval.
7. **Mandatory Verification Gate:** Always run `powershell -ExecutionPolicy Bypass -File scripts/verify.ps1` and verify exit code `0` before committing or pushing.

## Modular Skills (`.agents/skills/`)
Load ONLY the skill(s) relevant to your single active task:
- `trip-audit-swarm` — Run a multi-angle real-world audit (closures, permits, dining, entry rules, flow) for Japan, Hawaii, South Korea, or Europe.
- `visual-decision-board` — Build a local plain-English photo decision walkthrough (`localhost:8765`) for subjective user picks.
- `destination-magazine` — Build or upgrade `itinerary.html?dest=<slug>` + `day.html` + 45–60 verified local photos + Esri region/day map.
- `shopping-hub` — Research and maintain watch-free arbitrage shopping guides across all 4 destinations.
- `deploy-and-qa` — Verify, commit, push, check AWS CodePipeline, invalidate CloudFront, run live browser QA, and record `progress.md`.
