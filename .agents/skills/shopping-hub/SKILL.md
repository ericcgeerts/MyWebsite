---
name: shopping-hub
description: >-
  Audit, expand, and maintain watch-free bring-home shopping guides across Japan, Hawaii,
  South Korea, and Europe inside shopping.html with honest price arbitrage, value-hold ratings,
  real customs/shipping rules, and ruthless tourist-trap cuts.
---

# Watch-Free Shopping Hub Procedure

Use this skill when building or updating `shopping.html` (`explore/shopping.js`, `explore/shopping.css`, `explore/media/shopping/*`).

## Core Curation Philosophy (Zero Fluff!)
1. **ZERO WATCHES:** Do not include watches on the Japan shopping guide unless explicitly requested. Focus on genuine value-holding pieces, frame-worthy wall art, bar-cart/home objects, non-denim design fashion, kitchen complements (traveler already owns a full-size MAC chef knife), real spirits arbitrage, and cult daily upgrades.
2. **Ruthless KEEP vs. CUT:** Never pad a destination with generic souvenirs. Every card MUST earn its suitcase space with:
   - Real local price vs. US retail/resale comparison
   - Honest value-hold / arbitrage badge
   - Exact store & neighborhood mapped to the itinerary day (checking closed days of week!)
   - Packing/customs reality (flat carry-on, checked bag, or shipping)
3. **Always Include a "Skip These Traps" Section** covering live 2026–2027 operational catches:
   - **Japan:** Nov 1, 2026 airport tax-refund overhaul (pay tax-in at register, scan at airport customs *before* bag drop), Air Canada 1-stop `YYZ` duty-free liquid confiscation trap, 100V resistive heating appliances (`+44%` overload on 120V), JP retail Switch 2 lock, Sony JDM Japanese-only menus, scalped X100VI/GR IV, Rimowa (`~16%` off), overpriced retail Porter Tanker (`$456`), Amore/Qoo tourist markups, bulky Nambu Tekki iron, Super Potato.
   - **Hawaii:** Real USPS Medium Flat-Rate Box Oct–Nov peak price (`$25.80` retail / `~$22` online — NOT `$18`!), strict USPS ban on beverage alcohol & flammable alcohol diffusers, USDA Hawaii Ag X-ray pass/fail list, July 1, 2027 Kona blend law (still skip all blends for 100% Kona/Kaʻū), fake monkeypod "Koa", zero-arbitrage OluKai, imported Mauna Loa nuts, Honolulu Cookie Co.
   - **South Korea:** Real Olive Young / Duty-Free / Seongsu design arbitrage, instant vs. airport VAT refund rules, and carry-on liquid limits.
   - **Europe:** EU `€100.01+` Global Blue / Planet VAT refund workflow (Paris / Amsterdam), French pharmacy cult buys, and carrying wine/design safely.
4. **Multi-Destination UI:** Support `?dest=japan|hawaii|korea|europe` tabs with separate saved carts/caps in `localStorage`, filter pills (`All`, `Holds Value`, `Wall Art & Home`, `Everyday`), verified local JPEGs (`>10 KB`, `0` broken), and ZERO PII.
