---
name: destination-magazine
description: >-
  Build or upgrade any destination (japan, hawaii, korea, europe) into the editorial
  Magazine Itinerary (itinerary.html?dest=<slug>), Expanded Interactive Region & Per-Day
  Esri Map, and Dedicated Per-Day Pages (day.html?dest=<slug>&day=N) with curated local photos
  and verified hyperlinks.
---

# Destination Magazine & Dedicated Day Pages Procedure

Use this skill when upgrading a destination (`japan`, `hawaii`, `korea`, `europe`) after user choices are locked in.

## 1. JSON Schema (`explore/<slug>-days.json`)
Mirror `explore/japan-days.json` and `explore/hawaii-days.json` exactly:
- Top-level fields: `slug`, `title`, `subtitle`, `heroPhoto`, `overview` (`center`, `zoom`, `minZoom`, `maxZoom`, `bounds`, `clusters`, `polylines`), `categories`, `days`.
- **CRITICAL DARK-MODE RULE:** Every entry in `categories` MUST use flat string colors (`label`, `color`, `lightColor`, `darkColor`) — NEVER nested objects like `{ dark: { color: "..." } }`.
- Every day (`1..N`) requires: `day`, `dayLabel`, `date`, `cityId`, `base`, `title`, `tagline`, `heroPhoto`, `heroAlt`, `stops[]`, `tips[]`, `flexNote`.
- Every stop requires: accurate numeric `lat` & `lng`, `category`, `time`, `title`, `summary`, `bullets[]`, unique local `photo` (`explore/media/<slug>-days/<file>.jpg`), and 2–3 verified `https://` `links[]` (`Official Site`, `Google Maps`, `Booking / Permits`).
- **ZERO PII:** Never include partner names, emails, or personal point balances.

## 2. Photo Curation (`explore/media/<slug>-days/`)
- Target **45–60 unique local JPEG photos** (zero duplicate SHA-256 hashes across stops).
- Fetch via English Wikipedia REST API (`/api/rest_v1/page/media-list/<Title>` and `/api/rest_v1/page/summary/<Title>`) with:
  - Custom `User-Agent: AntigravityTravelGuide/1.0 (https://ericconnelly.me)`
  - **350–400ms delay** between every HTTP request (prevents Wikimedia 429 rate limits!)
  - Use the exact `srcset` or `thumbnail.source` URL returned — do NOT string-replace `/\d+px-/` arbitrarily (returns HTTP 400).
- Verify every file is `> 10 KB`, has valid JPEG magic bytes (`FF D8 FF`), and decodes cleanly.

## 3. Wire Into `itinerary.js` & `day.js`
- Register `<slug>: 'explore/<slug>-days.json?v=1'` in `MAGAZINE_URLS` in both `explore/itinerary.js` and `explore/day.js`.
- Keep `itinerary.html?dest=<slug>` clean and clutter-free (Hero + Expanded Interactive Region/Day Map + Day Card Grid — NO `Overview`, `Realistic Budgets`, or `Locked-In Choices` blocks rendered in the magazine view).
- Sync `explore/<slug>.json`, `explore/budget-data.json`, and local markdown artifacts so every number and venue matches across the entire hub.
- Bump `?v=` cache-busters on every modified JS/CSS/JSON URL in `itinerary.html`, `day.html`, `budget.html`, and `<slug>.html`.
