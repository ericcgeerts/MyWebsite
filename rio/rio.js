(function () {
  'use strict';

  var MONTHS = [
    {
      id: 'jan',
      name: 'January 2027',
      short: 'Jan',
      verdict: 'Good Cash · Mid-Mo',
      badgeClass: 'badge-cobalt',
      barClass: 'bar-cobalt',
      barPct: 48,
      filters: ['all'],
      cashHeadline: '$740–$854',
      cashDates: '$740 (Jan 31) · $777 (Jan 16–26) · $854 (Jan 12–24)',
      spikeTag: 'Spike $1,000–$1,110',
      spikeDetail: '$1,000 (Jan 4–5 NYE tail) & $1,110 (Jan 28 pre-Carnival build)',
      pointsShort: '60k–80k · 1.0¢–1.6¢',
      pointsDetail: 'Pay cash mid-month ($740–$777 yields <1.1¢/pt); only burn 60k–68k fixed awards if flying Jan 1–5 NYE tail or Jan 28 ($1,000–$1,110 = 1.3¢–1.6¢/pt).',
      weatherShort: '87°F / 76°F · Wettest',
      weatherFull: '87°F / 76°F (31°C / 24°C) · 5.1–6.8 in rain · Scorching, humid, afternoon tropical downpours.',
      crowds: 'High — Full Brazilian summer school break (férias escolares all month)',
      airlines: 'AA (DCA–MIA–GIG), UA (IAD–IAH–GIG), DL/LA (DCA–ATL–GIG), COPA (IAD/BWI–PTY–GIG $892), plus Air Canada seasonal AC84/85 (YYZ–GIG, 3x/wk).',
      travelTime: '~12.5–15h (1 stop); Basic Economy includes 1 full carry-on (AA checked bag +$140 RT).',
      events: 'Réveillon spillover (Jan 1–5) + Brazilian summer vacation all month; pre-Carnival street blocos start warming up late January.',
      cardNote: 'Mid-Jan $777 cash ok; avoid Jan 1–5 NYE tail & humid peak',
      action: 'Wait until Jan 16–31 ($740–$777) for cash, or push to post-Carnival mid-February for $684–$688 fares and lighter crowds.',
      isSpikeAction: false,
      gfQuery: 'Flights from WAS to GIG on 2027-01-16 through 2027-01-28 roundtrip economy 1 stop or fewer'
    },
    {
      id: 'feb',
      name: 'February 2027',
      short: 'Feb',
      verdict: 'Split · Carnival Spike',
      badgeClass: 'badge-crimson',
      barClass: 'bar-crimson',
      barPct: 86,
      filters: ['all', 'sweet', 'spike'],
      cashHeadline: '$684 / $1,190+',
      cashDates: '$684–$688 post-Carnival (Feb 19–Mar 5) · $1,190–$1,627 Carnival',
      spikeTag: 'Carnival $1,190–$1,627',
      spikeDetail: 'Feb 2–4 departures: COPA $1,190 · AV+G3 $1,320 · DL+LA $1,401 · AA $1,627',
      pointsShort: '60k–80k · 1.5¢–2.2¢ peak',
      pointsDetail: 'BURN POINTS for Carnival (Feb 2–10: 68k Qatar Avios on AA $1,627 = 2.2¢/pt; 60k–70k LifeMiles = 1.6¢–2.0¢/pt). PAY CASH after Feb 17 ($684–$700 = <0.9¢/pt).',
      weatherShort: '88°F / 76°F · Hottest',
      weatherFull: '88°F / 76°F (31°C / 24°C) · 4.0–5.1 in rain · Hottest month of the year with high humidity.',
      crowds: 'Extreme Feb 5–13 (Carnival) → Moderate after Feb 21',
      airlines: 'Post-Carnival: COPA ($684–$688 PTY), DL/LA ($697–$701 ATL), AA ($700 MIA Basic / $879 Main Cabin +$179), AC seasonal AC84/85 (YYZ–GIG).',
      travelTime: '12.5–15h (1 stop); Basic includes 1 carry-on. AA Main Cabin adds $179 RT vs +$140 RT for 1 checked bag on Basic.',
      events: 'Rio Carnival 2027 (Fri Feb 5–Ash Wed Feb 10; Sambadrome Special Group Feb 7–9; Carnival Tuesday Feb 9; Champions’ Parade Sat Feb 13) + Rio Open ATP 500 (Feb 13–21, Jockey Club Gávea).',
      cardNote: 'Carnival Feb 5–13 spikes hard; post-Feb 17 drops to $684!',
      action: 'Two totally different months: burn fixed points early if visiting for Carnival (Feb 2–10), or fly Feb 19+ on $684–$700 cash.',
      isSpikeAction: true,
      gfQuery: 'Flights from WAS to GIG on 2027-02-19 through 2027-03-03 roundtrip economy 1 stop or fewer'
    },
    {
      id: 'mar',
      name: 'March 2027',
      short: 'Mar',
      verdict: '★ Best Value Cash',
      badgeClass: 'badge-emerald',
      barClass: 'bar-emerald',
      barPct: 24,
      filters: ['all', 'sweet'],
      cashHeadline: '$688–$713',
      cashDates: '$688 (Mar 4–6, 11) · ~$700 early-to-mid month',
      spikeTag: 'Spring Break $925–$1,000',
      spikeDetail: '$925 (Mar 15) & $1,000 (Mar 21) US Spring Break / pre-Easter',
      pointsShort: '60k–80k · 0.7¢–0.9¢',
      pointsDetail: 'PAY CASH early March ($688–$700 RT makes 60k–80k points worth <0.95¢/pt). Avoid Mar 15–28 Spring Break / Easter hump.',
      weatherShort: '86°F / 75°F · Warm/Wet',
      weatherFull: '86°F / 75°F (30°C / 23°C) · 4.0–5.1 in rain · Late summer heat & storms ease gradually in the second half.',
      crowds: 'Low early month → Domestic bump Easter (Mar 26–28)',
      airlines: 'COPA ($688–$713 PTY), DL/LA (~$700 ATL), AA (~$700 MIA), plus final weeks of Air Canada seasonal AC84/85 (YYZ–GIG runs through Mar 27, 2027!).',
      travelTime: '12.5–15h (1 stop); Basic Economy includes 1 carry-on.',
      events: 'Easter / Semana Santa (Good Friday Mar 26, Easter Sunday Mar 28). Air Canada YYZ–GIG seasonal service wraps Mar 27.',
      cardNote: 'Early Mar $688 floor; watch Mar 15–28 Spring Break & Easter',
      action: 'Book cash for Mar 4–12 departures ($688–$700) to dodge both Carnival heat and late-March Easter/Spring Break fares.',
      isSpikeAction: false,
      gfQuery: 'Flights from WAS to GIG on 2027-03-04 through 2027-03-16 roundtrip economy 1 stop or fewer'
    },
    {
      id: 'apr',
      name: 'April 2027',
      short: 'Apr',
      verdict: '★ Best Value Cash',
      badgeClass: 'badge-emerald',
      barClass: 'bar-emerald',
      barPct: 24,
      filters: ['all', 'sweet', 'weather'],
      cashHeadline: '$688',
      cashDates: '$688 (Apr 7, 11, 13–17, 28)',
      spikeTag: 'Easter tail $839–$855',
      spikeDetail: '$839 (Apr 3) & $855 (Apr 8) minor bumps only',
      pointsShort: '60k–80k · 0.7¢–0.9¢',
      pointsDetail: 'PAY CASH. Even on $688 COPA, 60k–80k awards yield just 0.69¢–0.91¢/pt after ~$115–$140 taxes.',
      weatherShort: '83°F / 73°F · Transition',
      weatherFull: '83°F / 73°F (28°C / 22°C) · 2.5–3.7 in rain · Warm beach water with noticeably lower humidity and fewer storms.',
      crowds: 'Low — Quiet post-summer shoulder month',
      airlines: 'COPA ($688 PTY, 14h03m–14h14m), AV+G3 ($855 BOG), UA ($866 IAH), AA ($970 MIA).',
      travelTime: '13–14.5h (COPA PTY cleanest & cheapest); Basic Economy includes 1 carry-on.',
      events: 'Tiradentes Day (Wed Apr 21, midweek national holiday — minimal fare or hotel pressure).',
      cardNote: 'Warm ocean, dropping humidity, quiet city & wide $688 cash',
      action: 'Great spring family-visit window: lock $688 COPA cash for Apr 11–28 once 2–4 months out.',
      isSpikeAction: false,
      gfQuery: 'Flights from WAS to GIG on 2027-04-13 through 2027-04-25 roundtrip economy 1 stop or fewer'
    },
    {
      id: 'may',
      name: 'May 2027',
      short: 'May',
      verdict: '★ Best Value Cash',
      badgeClass: 'badge-emerald',
      barClass: 'bar-emerald',
      barPct: 30,
      filters: ['all', 'sweet', 'weather'],
      cashHeadline: '$700–$738',
      cashDates: '$700 (May 12) · $732–$738 Sundays',
      spikeTag: 'Mem. Day $950',
      spikeDetail: '$950 (May 15 & May 29 Memorial Day / Marathon weekend)',
      pointsShort: '60k–80k · 0.7¢–0.95¢',
      pointsDetail: 'PAY CASH. AA $700 nonstop-to-MIA (12h21m total!) easily beats burning 68k Qatar Avios (0.86¢/pt) or 80k Aeroplan (0.70¢/pt).',
      weatherShort: '79°F / 69°F · Crisp & Dry',
      weatherFull: '79°F / 69°F (26°C / 19°C) · 1.9–2.8 in rain · Comfortable sunny days, cool evenings, low humidity.',
      crowds: 'Low May 1–25 → Busy May 27–30 (Corpus Christi + Marathon)',
      airlines: 'AA ($700 DCA–MIA–GIG, 12h21m!), UA ($755–$793 IAH), COPA ($765 PTY), AV+G3 ($855 BOG).',
      travelTime: '12.3–15.3h (AA DCA–MIA–GIG is the fastest 1-stop option); Basic includes 1 carry-on.',
      events: 'Labour Day (Sat May 1), Corpus Christi long weekend (Thu May 27), and Maratona do Rio (May 27–30; full marathon Sun May 30 closes Copacabana/Ipanema/Flamengo roads).',
      cardNote: 'Fast 12h21m AA $700 cash & crisp 79°F weather (skip May 27–30)',
      action: 'Target May 5–24 on $700 AA cash (12h21m via MIA) before Marathon & Memorial Day weekend surge.',
      isSpikeAction: false,
      gfQuery: 'Flights from WAS to GIG on 2027-05-12 through 2027-05-24 roundtrip economy 1 stop or fewer'
    },
    {
      id: 'jun',
      name: 'June 2027',
      short: 'Jun',
      verdict: 'Split · FIFA WWC Jun 24',
      badgeClass: 'badge-amber',
      barClass: 'bar-amber',
      barPct: 68,
      filters: ['all', 'sweet', 'spike', 'weather'],
      cashHeadline: '$700 / $1,090',
      cashDates: '$700 (Jun 3) · $738 (Jun 6, 13, 20) · Late Jun $890–$1,090',
      spikeTag: 'FIFA WWC $1,090',
      spikeDetail: '$890–$988 mid-to-late Jun → $1,090 (Jun 26 FIFA WWC Opening!)',
      pointsShort: '60k–80k · 1.4¢–1.6¢ late',
      pointsDetail: 'PAY CASH Jun 1–20 ($700–$738 = <0.95¢/pt). From Jun 22 onward, cash surges for FIFA WWC — burn 60k–68k fixed points if saver space exists.',
      weatherShort: '78°F / 67°F · Dry Winter',
      weatherFull: '78°F / 67°F (25°C / 18°C) · 1.2–1.8 in rain · Glorious dry sunny days, crisp nights, very low humidity.',
      crowds: 'Low Jun 1–20 → High Surge from Jun 24 (World Cup)',
      airlines: 'AA (MIA), COPA (PTY), UA (IAH). Aeroplan 40k fixed & UA 40k–49.5k saver observed on US hubs in early June.',
      travelTime: '12.5–15h (1 stop); Basic Economy includes 1 carry-on.',
      events: 'MAJOR 2027 EVENT: FIFA Women’s World Cup Brazil 2027 kicks off Thu Jun 24 at Estádio do Maracanã (Brazil vs. New Zealand)! Traditional Festa Junina celebrations throughout June.',
      cardNote: 'Early Jun (1–20) = $700 dry bliss; Jun 24 kicks off FIFA WWC!',
      action: 'Fly Jun 3–20 on $700–$738 cash and exit before Jun 24 — or book award seats 6–10 months ahead if attending World Cup.',
      isSpikeAction: true,
      gfQuery: 'Flights from WAS to GIG on 2027-06-03 through 2027-06-15 roundtrip economy 1 stop or fewer'
    },
    {
      id: 'jul',
      name: 'July 2027',
      short: 'Jul',
      verdict: 'Spike · Burn Points',
      badgeClass: 'badge-crimson',
      barClass: 'bar-crimson',
      barPct: 96,
      filters: ['all', 'spike', 'weather'],
      cashHeadline: '$982–$1,323+',
      cashDates: 'Peak Jul 3–21 ($982–$2,629) · $688 post-Final Jul 25!',
      spikeTag: 'AA hits $2,629!',
      spikeDetail: 'COPA $982–$1,079 · UA $1,321–$1,323 · AA surges up to $2,629!',
      pointsShort: '60k–80k · 1.4¢–2.8¢+',
      pointsDetail: 'BURN POINTS during Jul 1–24 FIFA WWC + school break (60k LifeMiles / 68k Qatar Avios / 80k Aeroplan yield 1.4¢–2.8¢+ vs $1,039–$2,629 cash!). Secret cash drop: Jul 25+ = $688.',
      weatherShort: '77°F / 66°F · Driest',
      weatherFull: '77°F / 66°F (25°C / 17°C) · 0.9–1.6 in rain · Coolest, driest, clearest skies of the year.',
      crowds: 'Extreme — FIFA Women’s World Cup Final (Jul 25) + Brazil winter school break + US summer break',
      airlines: 'COPA ($982–$1,079 peak, 13h19m at $1,039), UA+G3 ($1,323 GRU), UA ($1,321+ IAH), AA ($2,629 peak). Rare Jul 11 dip ($738) & Jul 25 drop ($688).',
      travelTime: '13.3–19.6h on peak COPA; watch long PTY layovers on cheaper peak fares.',
      events: 'FIFA Women’s World Cup Brazil 2027 runs all month, culminating in The Final on Sun Jul 25 at Estádio do Maracanã! Overlaps Brazilian recesso escolar (mid-to-late July).',
      cardNote: 'FIFA WWC Final Jul 25 + school break; Jul 25+ drops to $688!',
      action: 'Avoid Jul 3–24 unless visiting for the World Cup (lock fixed awards 6–10 months out). Otherwise depart Jul 25+ for $688 cash!',
      isSpikeAction: true,
      gfQuery: 'Flights from WAS to GIG on 2027-07-25 through 2027-08-06 roundtrip economy 1 stop or fewer'
    },
    {
      id: 'aug',
      name: 'August 2027',
      short: 'Aug',
      verdict: '★ Best Value Cash',
      badgeClass: 'badge-emerald',
      barClass: 'bar-emerald',
      barPct: 26,
      filters: ['all', 'sweet', 'weather'],
      cashHeadline: '$688–$785',
      cashDates: '$688 (Aug 1, 15, 22, 29–30) · $785–$855 mid-week',
      spikeTag: 'Minor $880–$895',
      spikeDetail: '$880–$895 on select early dates (Aug 2, 4, 7)',
      pointsShort: '60k–80k · 0.7¢–0.95¢',
      pointsDetail: 'PAY CASH on $688 Sunday/late-month dates (<0.92¢/pt on awards). Save points for winter spikes.',
      weatherShort: '78°F / 67°F · Driest',
      weatherFull: '78°F / 67°F (26°C / 18°C) · 0.9–1.8 in rain · Tied with July for driest skies, crisp mornings, sunny 78°F afternoons.',
      crowds: 'Low — Post-World Cup & post-school-break calm',
      airlines: 'COPA (PTY), AA (MIA), UA (IAH), AV+G3 (BOG).',
      travelTime: '12.5–15h (1 stop); Basic Economy includes 1 carry-on.',
      events: 'No major national holidays or mega-festivals — clean post-FIFA World Cup lull across Rio.',
      cardNote: 'Driest skies, post-World Cup lull & $688 Sunday departures',
      action: 'Top dry-weather pick: book $688 cash on Aug 15, 22, or 29–30 for sunshine, zero crowds, and low hotel/airfare rates.',
      isSpikeAction: false,
      gfQuery: 'Flights from WAS to GIG on 2027-08-15 through 2027-08-27 roundtrip economy 1 stop or fewer'
    },
    {
      id: 'sep',
      name: 'September 2027',
      short: 'Sep',
      verdict: '★ #1 Sweet Spot',
      badgeClass: 'badge-emerald',
      barClass: 'bar-emerald',
      barPct: 18,
      filters: ['all', 'sweet', 'weather'],
      cashHeadline: '$684–$688',
      cashDates: '$684–$700 nearly all month (Sep 2–24 widest floor of 2027!)',
      spikeTag: 'Max $815–$839',
      spikeDetail: 'Tiny ceiling of $815–$839 (Sep 13, 25) — zero real spikes!',
      pointsShort: '60k–80k · 0.68¢–0.90¢',
      pointsDetail: 'DEFINITELY PAY CASH. At $684–$700 RT, fixed awards yield only 0.68¢–0.90¢/pt — worst month to burn points, best month to pay cash.',
      weatherShort: '79°F / 68°F · Prime Spring',
      weatherFull: '79°F / 68°F (27°C / 19°C) · 1.6–2.2 in rain · Warm beach afternoons, cool evenings, still dry before summer rain.',
      crowds: 'Very Low — NO Rock in Rio in 2027! (Next edition Sep 2028)',
      airlines: 'COPA ($684–$688 PTY, 14h14m), AA ($700 DCA–MIA–GIG, 12h14m!), AV+G3 ($839 BOG), UA+G3 ($899).',
      travelTime: '12.2–14.2h (AA $700 is 12h14m total!); Basic Economy includes 1 carry-on.',
      events: 'Independence Day (Tue Sep 7, light midweek bump). Critically, Rock in Rio is biennial and skips 2027 (next Sep 2028) — unlocking the cleanest September in years!',
      cardNote: '#1 month of 2027: $684–$700 daily, 79°F & NO Rock in Rio!',
      action: 'Gold-standard family visit month: book AA $700 (12h14m via MIA) or COPA $684–$688 cash 2–4 months ahead.',
      isSpikeAction: false,
      gfQuery: 'Flights from WAS to GIG on 2027-09-09 through 2027-09-21 roundtrip economy 1 stop or fewer'
    },
    {
      id: 'oct',
      name: 'October 2027',
      short: 'Oct',
      verdict: '★ #1 Sweet Spot',
      badgeClass: 'badge-emerald',
      barClass: 'bar-emerald',
      barPct: 20,
      filters: ['all', 'sweet', 'weather'],
      cashHeadline: '$688–$700',
      cashDates: '$688–$700 nearly all month (7-week streak through Nov 19!)',
      spikeTag: 'Max $815–$830',
      spikeDetail: 'Minor $815–$830 bumps (Oct 2, 16, 23) — virtually flat floor',
      pointsShort: '60k–80k · 0.69¢–0.92¢',
      pointsDetail: 'DEFINITELY PAY CASH. $688 COPA / $700 AA cash leaves 60k–80k awards below 0.92¢/pt.',
      weatherShort: '80°F / 70°F · Warm Spring',
      weatherFull: '80°F / 70°F (28°C / 20°C) · 2.2–3.0 in rain · Warm beach weather before November rain ramps up.',
      crowds: 'Low — Quiet pre-summer shoulder',
      airlines: 'COPA ($688 PTY), AA ($700 MIA, 12h14m), AV+G3 (~$839 BOG).',
      travelTime: '12.2–14.2h (1 stop); Basic Economy includes 1 carry-on.',
      events: 'Nossa Senhora Aparecida / Children’s Day (Tue Oct 12 — minor domestic travel bump only).',
      cardNote: '7 straight weeks of $688–$700 cash & warm 80°F beach weather',
      action: 'Tied with September for best overall value — grab $688 COPA or $700 AA cash with zero spike risk.',
      isSpikeAction: false,
      gfQuery: 'Flights from WAS to GIG on 2027-10-14 through 2027-10-26 roundtrip economy 1 stop or fewer'
    },
    {
      id: 'nov',
      name: 'November 2027',
      short: 'Nov',
      verdict: 'Split · Thanksg. Spike',
      badgeClass: 'badge-amber',
      barClass: 'bar-amber',
      barPct: 76,
      filters: ['all', 'sweet', 'spike'],
      cashHeadline: '$688 / $1,320+',
      cashDates: '$688–$700 (Nov 1–19, 21) · $1,320–$1,420 (Nov 20–23)',
      spikeTag: 'Thanksg. $1,320–$1,420',
      spikeDetail: 'Nov 20–23 US Thanksgiving departures double to $1,320–$1,420!',
      pointsShort: '60k–80k · 1.5¢–2.1¢ peak',
      pointsDetail: 'PAY CASH Nov 1–19 ($688–$700 = <0.92¢/pt). BURN POINTS if flying Nov 20–23 Thanksgiving ($1,320–$1,420 = 1.5¢–2.1¢/pt on 60k–80k fixed awards!).',
      weatherShort: '82°F / 71°F · Warming/Wet',
      weatherFull: '82°F / 71°F (28°C / 21°C) · 3.9–4.9 in rain · Warmer summer onset with increasing afternoon showers.',
      crowds: 'Low Nov 1–14 → Holiday bump Nov 15 & US Thanksgiving',
      airlines: 'COPA ($688/$713 PTY), AA ($700 MIA — 11h59m from BWI / 13h31m from DCA!), AV+G3 ($839 BOG).',
      travelTime: '12–14h (BWI–MIA–GIG hits 11h59m!); Basic Economy includes 1 carry-on.',
      events: 'All Souls’ Day (Tue Nov 2), Republic Day (Mon Nov 15 — 3-day Brazilian weekend), US Thanksgiving (Thu Nov 25).',
      cardNote: 'Nov 1–19 sits at $688–$700; Nov 20–23 doubles for Thanksgiving',
      action: 'Depart by Nov 19 on $688–$700 cash (even returning after Thanksgiving if needed), or burn 60k–68k points for Nov 20–23.',
      isSpikeAction: true,
      gfQuery: 'Flights from WAS to GIG on 2027-11-05 through 2027-11-17 roundtrip economy 1 stop or fewer'
    },
    {
      id: 'dec',
      name: 'December 2027',
      short: 'Dec',
      verdict: 'Opens Jan ’27 · Peak NYE',
      badgeClass: 'badge-crimson',
      barClass: 'bar-crimson',
      barPct: 92,
      filters: ['all', 'spike'],
      cashHeadline: 'Opens Jan ’27',
      cashDates: 'Early Dec hist. $720–$850 · Late Dec / NYE $1,260–$1,800+',
      spikeTag: 'NYE $1,260–$1,800+',
      spikeDetail: 'Dec 15–31 Réveillon surge (schedules past Nov 25 open in Jan 2027)',
      pointsShort: '60k–80k · 1.5¢–2.8¢ NYE',
      pointsDetail: 'TOP POINTS PLAY OF THE YEAR for Dec 18–31! Lock 60k–70k LifeMiles, 68k Qatar Avios, or 80k Aeroplan (incl. AC seasonal YYZ–GIG!) right when calendars open in Jan 2027 (1.5¢–2.8¢/pt).',
      weatherShort: '85°F / 74°F · Hot & Wet',
      weatherFull: '85°F / 74°F (30°C / 23°C) · 4.9–6.9 in rain · Hot peak summer returns with frequent tropical rainstorms.',
      crowds: 'Moderate Dec 1–14 → Extreme Dec 18–Jan 3 (Réveillon)',
      airlines: 'All year-round carriers (COPA, AA, DL/LA, UA, AV) PLUS Air Canada seasonal AC84/85 (YYZ–GIG) resuming in December 2027!',
      travelTime: '12.5–15h (1 stop); book early for nonstop-hub 1-stop connections before holiday sellouts.',
      events: 'Brazilian school year ends Dec 15–20; Christmas (Sat Dec 25); Copacabana Réveillon New Year’s Eve fireworks (Dec 28–Jan 3 — highest demand of the year).',
      cardNote: 'Inventory opens Jan ’27 (330–355d); burn points for Dec 18–31!',
      action: 'Set calendar alerts for mid-to-late January 2027 (330–355d out): pay cash for Dec 1–10 (~$720–$850), or snipe fixed awards immediately for Christmas/Réveillon.',
      isSpikeAction: true,
      gfQuery: 'Flights from WAS to GIG roundtrip economy 1 stop or fewer'
    }
  ];

  /* Theme Toggle (Synced with localStorage['travel-theme']) */
  var themeBtn = document.getElementById('theme-toggle');
  var sunSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>';
  var moonSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';

  function getTheme() {
    return document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
  }

  function applyTheme(next) {
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('travel-theme', next); } catch (e) {}
    if (themeBtn) {
      themeBtn.innerHTML = next === 'dark' ? sunSvg : moonSvg;
      themeBtn.setAttribute('aria-label', next === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    }
  }

  if (themeBtn) {
    applyTheme(getTheme());
    themeBtn.addEventListener('click', function () {
      applyTheme(getTheme() === 'dark' ? 'light' : 'dark');
    });
  }

  /* Render 12-Month Grid & Filter Controls */
  var gridEl = document.getElementById('months-grid');
  var countEl = document.getElementById('month-count');
  var filterBtns = Array.prototype.slice.call(document.querySelectorAll('.filter-btn'));
  var currentFilter = 'all';
  var activeIndex = -1;
  var lastTriggerEl = null;

  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderGrid() {
    if (!gridEl) return;
    var visible = MONTHS.filter(function (m) {
      return currentFilter === 'all' || m.filters.indexOf(currentFilter) !== -1;
    });

    if (countEl) {
      var labelMap = {
        all: 'Showing all 12 months of 2027',
        sweet: 'Showing ' + visible.length + ' sweet-spot cash months ($684–$738 floor)',
        spike: 'Showing ' + visible.length + ' spike / burn-points months',
        weather: 'Showing ' + visible.length + ' best-weather months (77°F–83°F, drier skies)'
      };
      countEl.textContent = labelMap[currentFilter] || ('Showing ' + visible.length + ' months');
    }

    gridEl.innerHTML = visible.map(function (m) {
      var idx = MONTHS.indexOf(m);
      return (
        '<button type="button" class="month-card" data-idx="' + idx + '">' +
          '<div class="month-card-top">' +
            '<span class="month-name">' + esc(m.name) + '</span>' +
            '<span class="badge ' + esc(m.badgeClass) + '">' + esc(m.verdict) + '</span>' +
          '</div>' +
          '<div class="month-metrics">' +
            '<div>' +
              '<span class="month-cash">' + esc(m.cashHeadline) + '</span>' +
              '<span class="month-cash-sub">1-Adult RT Economy (&le;1 stop)</span>' +
            '</div>' +
            '<span class="month-spike-tag">' + esc(m.spikeTag) + '</span>' +
          '</div>' +
          '<div class="month-bar-track" aria-hidden="true">' +
            '<div class="month-bar-fill ' + esc(m.barClass) + '" style="width:' + m.barPct + '%"></div>' +
          '</div>' +
          '<div class="month-meta-rows">' +
            '<div class="month-meta-line">' +
              '<span class="month-meta-label">Points</span>' +
              '<span class="month-meta-val">' + esc(m.pointsShort) + '</span>' +
            '</div>' +
            '<div class="month-meta-line">' +
              '<span class="month-meta-label">Weather</span>' +
              '<span class="month-meta-val">' + esc(m.weatherShort) + '</span>' +
            '</div>' +
          '</div>' +
          '<div class="month-highlight">' +
            '<span>' + esc(m.cardNote) + '</span>' +
            '<span class="month-cta">Details &rarr;</span>' +
          '</div>' +
        '</button>'
      );
    }).join('');
  }

  filterBtns.forEach(function (btn) {
    btn.addEventListener('click', function () {
      currentFilter = btn.getAttribute('data-filter') || 'all';
      filterBtns.forEach(function (b) {
        var on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      renderGrid();
    });
  });

  if (gridEl) {
    gridEl.addEventListener('click', function (e) {
      var card = e.target.closest('.month-card');
      if (!card) return;
      var idx = parseInt(card.getAttribute('data-idx'), 10);
      if (!isNaN(idx)) {
        lastTriggerEl = card;
        openModal(idx);
      }
    });
  }

  /* Modal Blow-Up Logic */
  var modalEl = document.getElementById('month-modal');
  var modalBadges = document.getElementById('modal-badges');
  var modalTitle = document.getElementById('modal-title');
  var modalSubtitle = document.getElementById('modal-subtitle');
  var modalBody = document.getElementById('modal-body');
  var modalClose = document.getElementById('modal-close');
  var modalPrev = document.getElementById('modal-prev');
  var modalNext = document.getElementById('modal-next');
  var modalGfLink = document.getElementById('modal-gf-link');

  function renderModal(idx) {
    var m = MONTHS[idx];
    if (!m) return;
    activeIndex = idx;

    modalBadges.innerHTML =
      '<span class="badge ' + esc(m.badgeClass) + '">' + esc(m.verdict) + '</span>' +
      '<span class="badge badge-cobalt">' + esc(m.weatherShort) + '</span>';

    modalTitle.textContent = m.name + ' — Rio de Janeiro (GIG)';
    modalSubtitle.textContent = m.crowds;

    modalBody.innerHTML =
      '<div class="modal-compare">' +
        '<div class="compare-box">' +
          '<div class="compare-label">Live Cash Floor (1 Adult RT)</div>' +
          '<div class="compare-val">' + esc(m.cashHeadline) + '</div>' +
          '<p class="compare-note">' + esc(m.cashDates) + '</p>' +
        '</div>' +
        '<div class="compare-box">' +
          '<div class="compare-label">Spike Window &amp; Points Math</div>' +
          '<div class="compare-val">' + esc(m.spikeTag) + '</div>' +
          '<p class="compare-note">' + esc(m.spikeDetail) + '</p>' +
        '</div>' +
      '</div>' +
      '<div class="modal-action-box' + (m.isSpikeAction ? ' is-spike' : '') + '">' +
        '<strong>Booking Action:</strong> ' + esc(m.action) +
      '</div>' +
      '<div class="detail-list">' +
        '<div class="detail-row">' +
          '<span class="detail-row-label">Cash vs. Points Verdict (0% Bonus)</span>' +
          '<p>' + esc(m.pointsDetail) + '</p>' +
        '</div>' +
        '<div class="detail-row">' +
          '<span class="detail-row-label">Cheapest Airlines, Hubs &amp; Baggage</span>' +
          '<p><strong>Routes:</strong> ' + esc(m.airlines) + '<br><strong>Time &amp; Bags:</strong> ' + esc(m.travelTime) + '</p>' +
        '</div>' +
        '<div class="detail-row">' +
          '<span class="detail-row-label">2027 Rio Events &amp; Weather</span>' +
          '<p><strong>Events:</strong> ' + esc(m.events) + '<br><strong>Weather:</strong> ' + esc(m.weatherFull) + '</p>' +
        '</div>' +
      '</div>';

    var prevM = MONTHS[(idx + MONTHS.length - 1) % MONTHS.length];
    var nextM = MONTHS[(idx + 1) % MONTHS.length];
    modalPrev.textContent = '\u2190 ' + prevM.short;
    modalNext.textContent = nextM.short + ' \u2192';
    modalGfLink.href = 'https://www.google.com/travel/flights?q=' + encodeURIComponent(m.gfQuery);
  }

  function openModal(idx) {
    renderModal(idx);
    modalEl.hidden = false;
    document.body.classList.add('modal-open');
    if (modalClose) modalClose.focus();
  }

  function closeModal() {
    if (!modalEl || modalEl.hidden) return;
    modalEl.hidden = true;
    document.body.classList.remove('modal-open');
    if (lastTriggerEl && typeof lastTriggerEl.focus === 'function') {
      lastTriggerEl.focus();
    }
  }

  if (modalEl) {
    modalEl.addEventListener('click', function (e) {
      if (e.target && e.target.getAttribute('data-close') === 'true') {
        closeModal();
      }
    });
  }
  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modalPrev) {
    modalPrev.addEventListener('click', function () {
      renderModal((activeIndex + MONTHS.length - 1) % MONTHS.length);
    });
  }
  if (modalNext) {
    modalNext.addEventListener('click', function () {
      renderModal((activeIndex + 1) % MONTHS.length);
    });
  }

  document.addEventListener('keydown', function (e) {
    if (!modalEl || modalEl.hidden) return;
    if (e.key === 'Escape') {
      closeModal();
    } else if (e.key === 'ArrowLeft') {
      renderModal((activeIndex + MONTHS.length - 1) % MONTHS.length);
    } else if (e.key === 'ArrowRight') {
      renderModal((activeIndex + 1) % MONTHS.length);
    }
  });

  renderGrid();
})();
