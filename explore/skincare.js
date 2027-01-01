(function () {
  'use strict';

  var STORAGE_THEME = 'travel-theme';

  var ICON_SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path></svg>';
  var ICON_MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>';
  var ICON_PLAY = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.14v14l11-7-11-7z"></path></svg>';

  var REGIONS = [
    {
      id: 'japan',
      kicker: 'Japan \u00b7 Tokyo & Osaka',
      title: 'Japan Skincare, Color & Head Spas',
      itineraryUrl: 'itinerary.html?dest=japan',
      itineraryLabel: 'Open Japan Itinerary \u2192',
      tipTag: 'Nov 2026 Tax-Free Rule',
      tipTone: 'is-emerald',
      tipHtml: '<strong>Airport Refund Method:</strong> Pay full 10% tax at the register (&yen;5,000+ / ~$31 ex-tax, physical passport), then scan at the airport tax-free kiosk before bag drop. <strong>Sealed bags are abolished</strong> &mdash; pack freely, just keep items unopened until departure. <em>(USD at &yen;162/$1)</em>',
      gridClass: ''
    },
    {
      id: 'hawaii',
      kicker: 'Hawaii \u00b7 O\u02bbahu & Honolulu',
      title: 'Honolulu K-Beauty, AI Facials & Head Spas',
      itineraryUrl: 'itinerary.html?dest=hawaii',
      itineraryLabel: 'Open Hawaii Itinerary \u2192',
      tipTag: 'Store Reality Check',
      tipTone: '',
      tipHtml: '<strong>Skip outdated guides:</strong> No physical Reiwatakiya store in Hawaii; Innisfree moved inside Sephora Ala Moana; standalone Face Shop &amp; Tonymoly closed. Go straight to <strong>Don Quijote Kaheka (24/7)</strong> &amp; <strong>Ala Moana 3F</strong>. <em>(Add ~4.7% GET + 15&ndash;20% tip for spas)</em>',
      gridClass: 'is-three'
    }
  ];

  var SPOTS = [
    {
      id: 'cosme-shin-okubo',
      region: 'japan',
      regionLabel: 'Japan',
      category: 'Megastores & K-Beauty',
      title: '@cosme TOKYO & OSAKA + Shin-Okubo Koreatown',
      location: 'Harajuku \u00b7 Umeda \u00b7 Shin-Okubo',
      price: '\u00a55,000+ Tax-Free',
      image: 'explore/media/skincare/shin-okubo-kbeauty.jpg',
      alt: 'Glowing Tokyo shopping district neon signs at night in Shinjuku near Shin-Okubo',
      bookBadge: 'Go 10 AM Weekdays',
      bookTone: '',
      bullets: [
        '<strong>@cosme TOKYO</strong> (Harajuku): 3 floors, ~750 J-Beauty &amp; K-Beauty brands, ranking walls, tester sinks &amp; mini COSME zone.',
        '<strong>@cosme OSAKA</strong> (LUCUA 1100 3F): Western Japan\u2019s largest (~500 brands / 12,000 items) right above JR Osaka Stn.',
        '<strong>Shin-Okubo</strong> (1 stop from Shinjuku): <em>fwee Agit</em>, <em>Skin Garden</em>, <em>COS:mura</em> &amp; <em>Re:Make</em> Seoul imports.'
      ],
      summary: 'Tokyo and Osaka\u2019s highest-density beauty haul corridor: pair Harajuku\u2019s 3-floor @cosme flagship with Shin-Okubo\u2019s Olive Young-style K-beauty street just one JR Yamanote stop from Shinjuku.',
      detailsLeftTitle: 'Where to Hit',
      detailsLeft: [
        '<strong>@cosme TOKYO (Harajuku):</strong> Across from JR Harajuku Stn. Drugstore petit-pla to SK-II/SUQQU/PRADA + free tester sinks.',
        '<strong>@cosme OSAKA (Umeda):</strong> LUCUA 1100 3F &mdash; Kansai sales rankings, viral K-beauty &amp; sample vending machines.',
        '<strong>Shin-Okubo Highlights:</strong> <em>fwee Agit Tokyo</em> (Blurry Pudding Pots &amp; custom keychains), <em>Skin Garden</em> (2-story dept store), <em>COS:mura</em> &amp; <em>Re:Make</em>.',
        '<strong>Easy Add-Ons:</strong> <em>Ainz &amp; Tulpe</em> (Shinjuku East Exit) &amp; <em>Shibuya Loft</em> (B1&ndash;6F).'
      ],
      detailsRightTitle: 'Smart Shopping Timing',
      detailsRight: [
        '<strong>Beat the lines:</strong> Hit @cosme right at opening and Shin-Okubo around 10:00 AM weekdays (weekends pack shoulder-to-shoulder).',
        '<strong>Nov 1, 2026 Tax-Free:</strong> Spend &yen;5,000+ (~$31) ex-tax per store/day with physical passport; scan at airport kiosk before checking bags.',
        '<strong>No sealed bags:</strong> Mandatory sealed bags &amp; &yen;500k consumables cap abolished &mdash; just do not open/use before leaving Japan.'
      ],
      callout: '<strong>Pro Tip:</strong> Save heavy liquid bottles (toners, shampoos, cleansing oils) for your final city so you pack once without sealed-bag bulk.',
      itineraryUrl: 'itinerary.html?dest=japan',
      itineraryLabel: 'View Japan Itinerary'
    },
    {
      id: 'japan-head-spa',
      region: 'japan',
      regionLabel: 'Japan',
      category: 'Microscopic Wet Head Spas',
      title: 'Rabbicour Ginza \u00b7 HEAD CONCIERGE \u00b7 Head Spa Kuu',
      location: 'Ginza \u00b7 Omotesando \u00b7 Osaka',
      price: '$68\u2013$153',
      image: 'explore/media/skincare/head-spa.jpg',
      alt: 'Warm relaxing hands-on spa wellness therapy on neutral linen towel',
      bookBadge: 'Book 2\u20134 Wks Ahead',
      bookTone: 'is-advance',
      bullets: [
        '<strong>Rabbicour Ginza</strong> ($85\u2013$128): Viral wet <em>Toshin-yoku</em> waterfall halo, themed rooms &amp; before/after scalp camera.',
        '<strong>HEAD CONCIERGE</strong> ($68\u2013$142, Tokyo &amp; Osaka) &amp; <strong>Head Spa Kuu</strong> ($125\u2013$153, luxury Osaka specialty).',
        '<strong>Same-room couples:</strong> <em>ASMR Twix</em> or <em>Head Spa Luxe</em> ($125\u2013$155+). <em>Skip dry Goku no Kimochi.</em>'
      ],
      summary: 'Authentic Japanese wet head spas featuring cascading Toshin-yoku warm-water halos, deep inner-muscle scalp therapy, and high-magnification before/after scalp cameras.',
      detailsLeftTitle: 'Top Verified Spas & Prices',
      detailsLeft: [
        '<strong>Rabbicour (Ginza):</strong> Light 75m &yen;13,800 ($85) &middot; Standard 90m &yen;15,800 ($98) &middot; Premium 90m w/ <em>Toshin-yoku</em> &yen;17,800 ($110) &middot; Luxury 120m &yen;20,800 ($128). Themed rooms +&yen;1,000.',
        '<strong>HEAD CONCIERGE (Tokyo/Osaka):</strong> 60m Trial &yen;11,000 ($68) &middot; 90m Standard &yen;17,000 ($105) &middot; 120m Luxury &yen;23,000 ($142). English site + LINE booking.',
        '<strong>Head Spa Kuu (Osaka Umeda/Shinsaibashi):</strong> 90m &yen;20,250&ndash;&yen;24,750 ($125&ndash;$153) &middot; 120m &yen;27,000&ndash;&yen;33,000 ($167&ndash;$204).',
        '<strong>2-Person Suites:</strong> <em>ASMR Twix Tokyo</em> (Shibuya/Shinjuku) &amp; <em>Head Spa Luxe</em> (~$125&ndash;$155+ pp).'
      ],
      detailsRightTitle: 'Booking & Couple Logistics',
      detailsRight: [
        '<strong>Lead time:</strong> Reserve online 2&ndash;4 weeks ahead for English-friendly portals.',
        '<strong>Buffer time:</strong> Add 15&ndash;30 minutes onto menu length for microscopic camera consultation + blow-dry.',
        '<strong>Couple strategy:</strong> Rabbicour uses single private rooms &mdash; book simultaneous side-by-side slots, or pick ASMR Twix for a shared suite.'
      ],
      callout: '<strong>Skip if you want water:</strong> Viral <em>Goku no Kimochi</em> is a 100% dry head massage (no shampoo or water halo) and notoriously hard to book as a visitor.',
      itineraryUrl: 'itinerary.html?dest=japan',
      itineraryLabel: 'View Japan Itinerary'
    },
    {
      id: 'color-analysis',
      region: 'japan',
      regionLabel: 'Japan',
      category: '16-Season Personal Color',
      title: 'R Dresser & BEAUTYMAP Ginza',
      location: 'Ginza \u00b7 Shinjuku \u00b7 Ebisu',
      price: '$130\u2013$179 / pp',
      image: 'explore/media/skincare/color-analysis.jpg',
      alt: 'Multi-shade warm and cool cosmetic color palette with makeup brushes for seasonal color analysis',
      bookBadge: 'Book 3\u20136+ Wks Ahead',
      bookTone: 'is-rose',
      bullets: [
        '<strong>R Dresser</strong> (best couple value): 16-Type Duo <strong>&yen;42,000 ($130/pp)</strong> in private pair rooms with English analyst.',
        '<strong>BEAUTYMAP Ginza:</strong> Run by former Shiseido product developers &mdash; 100% English 16-Type + cosmetic recs <strong>($179/pp duo)</strong>.',
        '<strong>Boutique backups:</strong> <em>Lisn Salon</em> (~13m from Shibuya) &amp; <em>Color Me Tokyo</em> ($123&ndash;$204/pp).'
      ],
      summary: 'Discover your exact 16-season undertone, best hair/metal shades, and exact J-Beauty & K-Beauty lip/blush matches before you hit @cosme or Ginza counters.',
      detailsLeftTitle: 'English-Friendly Studios & Duo Rates',
      detailsLeft: [
        '<strong>R Dresser (Ginza / Shinjuku / Ebisu):</strong> 16-Type Solo &yen;22,000 ($136) &rarr; <strong>Duo &yen;42,000 total ($259 / $130 pp)</strong>. 4-Season Duo &yen;38,000 ($235).',
        '<strong>R Dresser Full Total (~3 hr):</strong> Color + Body + Face Type Duo &yen;66,000&ndash;&yen;70,000 ($407&ndash;$432 total). Request English analyst.',
        '<strong>BEAUTYMAP (Ginza):</strong> 80-min Duo 4-Type + 16-Type + Makeup Recs <strong>&yen;58,000 total ($358 / $179 pp)</strong>, 100% English.',
        '<strong>Boutique Alts:</strong> <em>Lisn Salon</em> &amp; <em>Color Me Tokyo</em> (Minami-Azabu), &yen;20,000&ndash;&yen;33,000/pp ($123&ndash;$204).'
      ],
      detailsRightTitle: 'Session Prep Checklist',
      detailsRight: [
        '<strong>Reserve early:</strong> English-speaking analyst slots sell out 3&ndash;6+ weeks ahead.',
        '<strong>Arrive bare-faced:</strong> Zero tinted sunscreen, foundation, or colored contact lenses so draping reads your true undertone.',
        '<strong>Bring your makeup bag:</strong> Analysts happily audit your everyday lipsticks and blushes on the spot.'
      ],
      callout: '<strong>Smart Sequencing:</strong> Book Personal Color Analysis <em>before</em> your @cosme TOKYO &amp; Shin-Okubo haul so you buy shades that actually flatter your season!',
      itineraryUrl: 'itinerary.html?dest=japan',
      itineraryLabel: 'View Japan Itinerary'
    },
    {
      id: 'japan-skin-scan',
      region: 'japan',
      regionLabel: 'Japan',
      category: 'Free English AI Skin Scans',
      title: 'SK-II Magic Scan & SHISEIDO Ginza',
      location: 'Ginza \u00b7 Shinjuku',
      price: '$0 Walk-In',
      image: 'explore/media/skincare/skin-scan.jpg',
      alt: 'Illuminated modern skincare wall displaying diagnostic skin panels for pores, redness, dehydration, and serums',
      bookBadge: 'Walk-In Friendly',
      bookTone: '',
      bullets: [
        '<strong>SK-II Magic Scan</strong> (Ginza Mitsukoshi / Takashimaya): Free contactless 3D scan for skin age, radiance &amp; hidden spots with <strong>English UI</strong>.',
        '<strong>SHISEIDO THE STORE (Ginza 7-chome):</strong> Free 1F/2F dual-camera <em>Beauty Alive Circulation Check</em> with international staff.',
        '<strong>Zero-sales-pitch derm alt:</strong> <em>Smart Skin Clinic</em> NeoVoir medical imaging (&yen;1,500&ndash;&yen;5,000 / $9&ndash;$31).'
      ],
      summary: 'Skip language-barrier guesswork at domestic counters: Ginza flagships and SK-II counters offer genuinely free, walk-in contactless 3D skin scans with smooth English support.',
      detailsLeftTitle: 'Best Free & Clinical Scans',
      detailsLeft: [
        '<strong>SK-II Magic Scan ($0):</strong> Ginza Mitsukoshi, Takashimaya Shinjuku &amp; airport duty-free. Most foreigner-friendly multilingual UI (optional Pitera sets $62&ndash;$278).',
        '<strong>SHISEIDO THE STORE Ginza ($0):</strong> Walk-in 1F/2F <em>Beauty Alive Circulation Check</em> (radiance, firmness, smoothness).',
        '<strong>IPSA Measured ($0):</strong> Isetan Shinjuku / Ginza Mitsukoshi hydration &amp; melanin readout (Japanese-led + translate app; customized ME ~$31&ndash;$43).',
        '<strong>Smart Skin Clinic ($9&ndash;$31):</strong> English-supported Tokyo derm clinic offering medical NeoVoir imaging with zero department-store pitch.'
      ],
      detailsRightTitle: 'Reality Check & Closures',
      detailsRight: [
        '<strong>SHISEIDO 4F Notice:</strong> Paid 4F <em>Personal Beauty Session</em> ($163&ndash;$204) was Japanese-only and permanently closes Feb 28, 2027 &mdash; stick to free 1F/2F!',
        '<strong>POLA &amp; Orbis:</strong> Primarily Japanese-only (POLA deep mapping + trial facial ~$37; Orbis quick check free).',
        '<strong>Translation tip:</strong> Keep Google Translate or DeepL handy for printouts and ingredient labels.'
      ],
      callout: '<strong>No-Obligation Tip:</strong> Both SK-II Magic Scan and SHISEIDO 1F/2F are walk-in friendly &mdash; snap a photo of your radar chart so you can shop matching serums anywhere.',
      itineraryUrl: 'itinerary.html?dest=japan',
      itineraryLabel: 'View Japan Itinerary'
    },
    {
      id: 'j-salon-honolulu',
      region: 'hawaii',
      regionLabel: 'Hawaii',
      category: 'Microscopic Wet Head Spa',
      title: 'J Salon (Kaka\u02bbako / Ward Village)',
      location: '1108 Auahi St \u00b7 Ward Village',
      price: '$149 (75\u201390m)',
      image: 'explore/media/skincare/honolulu-spa.jpg',
      alt: 'Warm golden-hour Honolulu palm trees and coastal resort relaxation',
      bookBadge: 'Book 1\u20132 Wks Ahead',
      bookTone: 'is-advance',
      bullets: [
        '<strong>Signature Japanese Head Spa ($149):</strong> Live-tablet <strong>digital microscope scalp camera</strong>, waterfall halo ring, steam, LED light &amp; massage.',
        'Luxury <em>K\u00e9rastase / Shu Uemura</em> formulas; upgrade to Gold Scalp + facial mask ($269).',
        '<strong>Strong runners-up:</strong> <em>Head Spa Tatsunosuke</em> ($95&ndash;$188, Rycroft St) &amp; <em>Head Spa Honolulu</em> ($95&ndash;$200).'
      ],
      summary: 'Honolulu\u2019s premier Japanese wet head spa under Anaha tower in Kaka\u02bbako, combining live microscopic scalp diagnostics with a warm waterfall halo ring.',
      detailsLeftTitle: 'Honolulu Head Spa Lineup',
      detailsLeft: [
        '<strong>J Salon (Ward Village / Auahi St):</strong> Signature 75&ndash;90m <strong>$149</strong> (microscope tablet scan + waterfall halo + steam + light therapy). Gold Scalp Spa <strong>$269</strong>.',
        '<strong>Head Spa Tatsunosuke (1550 Rycroft St):</strong> Right by Ala Moana/Keeaumoku; Japanese waterfall halo + microscope diagnostics &amp; Hawaiian lomilomi fusion, <strong>$95&ndash;$188+</strong>.',
        '<strong>Head Spa Honolulu:</strong> Root diagnostic + Milbon Gold &mdash; 60m Relaxation <strong>$95</strong> &middot; 60m Advanced <strong>$115</strong> &middot; 110m Head Spa + Ageless Facial <strong>$200</strong>.'
      ],
      detailsRightTitle: 'Booking & Pricing Notes',
      detailsRight: [
        '<strong>Reserve early:</strong> Book 1&ndash;2 weeks ahead for weekend or back-to-back couple appointments (CC guarantee, 24-hr cancel policy at J Salon).',
        '<strong>Tax &amp; gratuity:</strong> Budget ~4.7% O\u02bbahu GET plus 15&ndash;20% tip on top of menu rates.',
        '<strong>Blow-dry check:</strong> Head Spa Honolulu includes self-dry with optional blow-dry add-on; confirm finishing when booking.'
      ],
      callout: '<strong>Perfect Pairing:</strong> J Salon sits right in Ward Village &mdash; grab coffee or lunch at South Shore Market right after your session.',
      itineraryUrl: 'itinerary.html?dest=hawaii',
      itineraryLabel: 'View Hawaii Itinerary'
    },
    {
      id: 'nara-hawaii',
      region: 'hawaii',
      regionLabel: 'Hawaii',
      category: 'AI Skin Dome & Korean Facials',
      title: 'NARA Hawaii (Ala Moana Center 3F)',
      location: 'Ala Moana Center \u00b7 Level 3',
      price: 'OPATRA AI Dome',
      image: 'explore/media/skincare/nara-facial.jpg',
      alt: 'Relaxing clinical spa facial mask application in a calm treatment room',
      bookBadge: 'Central Honolulu',
      bookTone: '',
      bullets: [
        'Curated K-Beauty boutique + <strong>OPATRA DOME PRO</strong> AI imaging dome scanning hydration, pores, pigmentation &amp; scalp follicles.',
        'Custom Korean RF &amp; barrier-repair facials tailored directly from your AI scan right inside Ala Moana.',
        '<strong>West O\u02bbahu bonus:</strong> <em>K Beauty Lab</em> (Ewa Beach/Kapolei) offers <strong>$50 3D Skin Analysis</strong> &amp; K-Signature head spas.'
      ],
      summary: 'Best central Honolulu stop for clinical Korean skin imaging and barrier facials without leaving Ala Moana Center.',
      detailsLeftTitle: 'Diagnostic & Facial Highlights',
      detailsLeft: [
        '<strong>OPATRA DOME PRO Scan:</strong> Multi-spectrum AI camera maps subsurface UV damage, pore congestion, moisture barrier &amp; scalp follicle health.',
        '<strong>Customized Korean Facials:</strong> Barrier-repair, hydration &amp; RF sculpting protocols matched to your scan results.',
        '<strong>K Beauty Lab (West O\u02bbahu):</strong> If driving toward Ko Olina, offers standalone <strong>3D Skin Analysis ($50)</strong>, Korean med-spa facials &amp; <em>Ultra Plasma</em> head spas.'
      ],
      detailsRightTitle: 'One-Stop Ala Moana Loop',
      detailsRight: [
        '<strong>Level 3:</strong> Start at <strong>NARA Hawaii</strong>, then walk over to <strong>Nature Republic</strong> (near UNIQLO).',
        '<strong>Level 2 (B Wing):</strong> Hit <strong>Sephora</strong> for <em>Innisfree</em> &amp; prestige K-Beauty.',
        '<strong>Department counters:</strong> Macy\u2019s &amp; Nordstrom carry full <em>Shiseido</em> &amp; luxury J-Beauty lines.'
      ],
      callout: '<strong>Post-Beach Recovery:</strong> Schedule a hydrating Korean barrier facial mid-trip after heavy sun and saltwater days for instant glass-skin bounce.',
      itineraryUrl: 'itinerary.html?dest=hawaii',
      itineraryLabel: 'View Hawaii Itinerary'
    },
    {
      id: 'donki-ala-moana',
      region: 'hawaii',
      regionLabel: 'Hawaii',
      category: '24/7 J-Beauty & K-Beauty Haul',
      title: 'Don Quijote Kaheka (24/7) + Ala Moana Run',
      location: '801 Kaheka St \u00b7 Ala Moana',
      price: 'Open 24/7',
      image: 'explore/media/skincare/cosme-megastore.jpg',
      alt: 'Clean cosmetic eyeshadow palette with mirror and soft makeup brushes',
      bookBadge: 'No Reservation Needed',
      bookTone: '',
      bullets: [
        '<strong>#1 Asian beauty megastore on O\u02bbahu:</strong> Viral K-Beauty wall (<em>COSRX, Anua, Medicube, Torriden, TIRTIR, Numbuzin, Biodance</em>) + J-Beauty icons (<em>Fino, Hada Labo, Senka</em>).',
        '<strong>Ala Moana 3F/2F:</strong> <em>Nature Republic</em> (3F), <em>Sephora</em> (2F for <em>Innisfree</em>) &amp; <em>Beauty Touch</em> inside Donki.',
        '<strong>Waik\u012bk\u012b walkable bonus:</strong> <em>Mitsuwa Marketplace</em> (International Market Place) + <em>Palama</em> off Keeaumoku.'
      ],
      summary: 'Your late-night, zero-hassle Honolulu haul hub: stock up on viral Korean serums, Japanese hair masks, and SPF refills in one air-conditioned 24/7 run.',
      detailsLeftTitle: 'What to Grab at Donki Kaheka',
      detailsLeft: [
        '<strong>Viral K-Beauty Wall:</strong> <em>COSRX, Anua, Numbuzin, Biodance</em> collagen masks, <em>Medicube, Torriden, TIRTIR</em> cushions &amp; <em>Beauty of Joseon</em>.',
        '<strong>J-Beauty Staples:</strong> <em>Shiseido Fino</em> hair mask, <em>Hada Labo Gokujyun</em>, <em>Senka Perfect Whip</em>, Japanese sheet masks &amp; sunscreens.',
        '<strong>Inside Counter:</strong> Dedicated <em>Beauty Touch</em> cosmetics section plus Japanese snacks right next door.'
      ],
      detailsRightTitle: 'Honolulu Store Reality Checks',
      detailsRight: [
        '<strong>Skip Reiwatakiya:</strong> No Hawaii location (US mainland only).',
        '<strong>Keeaumoku \u201cKorea Town\u201d:</strong> Pair K-BBQ with <em>Palama Supermarket</em> (1670 Makaloa St), though redevelopment makes Don Quijote Kaheka 1 block away much more reliable.',
        '<strong>Waik\u012bk\u012b quick stop:</strong> <em>Mitsuwa Marketplace</em> stocks J-Beauty staples &amp; character collabs.'
      ],
      callout: '<strong>Best Time to Go:</strong> Drop by Don Quijote Kaheka after dinner or late evening &mdash; it is open 24/7 with easy parking and zero daytime crowds.',
      itineraryUrl: 'itinerary.html?dest=hawaii',
      itineraryLabel: 'View Hawaii Itinerary'
    }
  ];

  var VIDEOS = [
    {
      region: 'japan',
      regionLabel: 'Japan',
      format: 'Walkthrough',
      title: '@cosme TOKYO 3-Floor Beauty Megastore Tour',
      creator: 'Tina Tanaka Harris \u00b7 Harajuku POV',
      url: 'https://www.youtube.com/watch?v=kXJlfq8N5JM',
      thumb: 'explore/media/skincare/shin-okubo-kbeauty.jpg',
      alt: 'Preview card for @cosme TOKYO 3-floor Harajuku beauty megastore walkthrough'
    },
    {
      region: 'japan',
      regionLabel: 'Japan',
      format: 'YouTube Short',
      title: 'Rabbicour Ginza Waterfall Head Spa (Toshin-yoku)',
      creator: 'greenonionbun \u00b7 Ginza Tokyo',
      url: 'https://www.youtube.com/shorts/15lo1841m3A',
      thumb: 'explore/media/skincare/head-spa.jpg',
      alt: 'Preview card for Rabbicour Ginza waterfall head spa YouTube Short'
    },
    {
      region: 'japan',
      regionLabel: 'Japan',
      format: 'Walkthrough',
      title: 'Tokyo 16-Season Personal Color Analysis Experience',
      creator: 'Roxxsaurus \u00b7 R Dresser Tokyo',
      url: 'https://www.youtube.com/watch?v=UAGo3RMDLN0',
      thumb: 'explore/media/skincare/color-analysis.jpg',
      alt: 'Preview card for Tokyo personal color analysis experience at R Dresser'
    },
    {
      region: 'hawaii',
      regionLabel: 'Hawaii',
      format: 'YouTube Short',
      title: 'Honolulu Japanese Microscopic Head Spa Preview',
      creator: 'Head Spa Honolulu \u00b7 O\u02bbahu',
      url: 'https://www.youtube.com/shorts/4P7jjcttzCs',
      thumb: 'explore/media/skincare/honolulu-spa.jpg',
      alt: 'Preview card for Honolulu Japanese head spa treatment Short'
    },
    {
      region: 'hawaii',
      regionLabel: 'Hawaii',
      format: 'Walkthrough',
      title: 'Don Quijote Honolulu K-Beauty & J-Beauty Haul',
      creator: 'Let\u2019s Go Liz \u00b7 Kaheka St Tour',
      url: 'https://www.youtube.com/watch?v=BaM65H-Bqmw',
      thumb: 'explore/media/skincare/cosme-megastore.jpg',
      alt: 'Preview card for Don Quijote Honolulu skincare and Asian beauty walkthrough'
    }
  ];

  var activeFilter = 'all';
  var lastFocusedEl = null;

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* ── Theme Toggle (Synced with travel-theme) ─────────────── */

  function getActiveTheme() {
    var t = document.documentElement.dataset.theme;
    if (t === 'dark' || t === 'light') return t;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  function updateThemeButton() {
    var btn = document.getElementById('theme-toggle');
    if (!btn) return;
    var current = getActiveTheme();
    var next = current === 'dark' ? 'light' : 'dark';
    btn.innerHTML = current === 'dark' ? ICON_SUN : ICON_MOON;
    btn.setAttribute('aria-label', 'Switch to ' + next + ' theme');
    btn.setAttribute('title', 'Switch to ' + next + ' theme');
  }

  function initThemeToggle() {
    updateThemeButton();
    var btn = document.getElementById('theme-toggle');
    if (!btn) return;
    btn.addEventListener('click', function () {
      var next = getActiveTheme() === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      try {
        localStorage.setItem(STORAGE_THEME, next);
      } catch (e) {}
      updateThemeButton();
    });
  }

  /* ── Render Spots & Videos ───────────────────────────────── */

  function renderCard(spot) {
    var bulletsHtml = spot.bullets.map(function (b) {
      return '<li>' + b + '</li>';
    }).join('');

    return (
      '<article class="spot-card" role="button" tabindex="0" data-spot-id="' + esc(spot.id) + '" aria-label="View details for ' + esc(spot.title) + '">' +
        '<div class="card-media-wrap">' +
          '<img class="card-media" src="' + esc(spot.image) + '" alt="' + esc(spot.alt) + '" width="1200" height="800" loading="lazy">' +
          '<div class="card-media-scrim" aria-hidden="true"></div>' +
          '<div class="card-badges-top">' +
            '<span class="card-cat">' + esc(spot.category) + '</span>' +
            '<span class="card-price">' + esc(spot.price) + '</span>' +
          '</div>' +
          '<div class="card-loc">' +
            '<span>' + esc(spot.location) + '</span>' +
            '<span class="card-expand-hint">Quick View</span>' +
          '</div>' +
        '</div>' +
        '<div class="card-body">' +
          '<h3 class="card-title">' + esc(spot.title) + '</h3>' +
          '<ul class="card-points">' + bulletsHtml + '</ul>' +
          '<div class="card-foot">' +
            '<span class="card-book-pill ' + esc(spot.bookTone) + '">' + esc(spot.bookBadge) + '</span>' +
            '<span class="card-more">Prices &amp; Tips &rarr;</span>' +
          '</div>' +
        '</div>' +
      '</article>'
    );
  }

  function renderSpots() {
    var root = document.getElementById('spots-root');
    if (!root) return;

    var visibleRegions = REGIONS.filter(function (reg) {
      return activeFilter === 'all' || activeFilter === reg.id;
    });

    root.innerHTML = visibleRegions.map(function (reg) {
      var cards = SPOTS.filter(function (s) { return s.region === reg.id; });
      return (
        '<section id="' + esc(reg.id) + '" class="dest-section" aria-labelledby="heading-' + esc(reg.id) + '">' +
          '<div class="section-head">' +
            '<div>' +
              '<span class="section-kicker">' + esc(reg.kicker) + '</span>' +
              '<h2 id="heading-' + esc(reg.id) + '">' + esc(reg.title) + '</h2>' +
            '</div>' +
            '<a class="section-link" href="' + esc(reg.itineraryUrl) + '">' + esc(reg.itineraryLabel) + '</a>' +
          '</div>' +
          '<div class="tip-strip">' +
            '<span class="tip-tag ' + esc(reg.tipTone) + '">' + esc(reg.tipTag) + '</span>' +
            '<div>' + reg.tipHtml + '</div>' +
          '</div>' +
          '<div class="cards-grid ' + esc(reg.gridClass) + '">' +
            cards.map(renderCard).join('') +
          '</div>' +
        '</section>'
      );
    }).join('');
  }

  function renderVideos() {
    var grid = document.getElementById('videos-grid');
    if (!grid) return;

    var visibleVideos = VIDEOS.filter(function (v) {
      return activeFilter === 'all' || activeFilter === v.region;
    });

    grid.innerHTML = visibleVideos.map(function (v) {
      return (
        '<a class="video-card" href="' + esc(v.url) + '" target="_blank" rel="noopener noreferrer">' +
          '<div class="video-thumb-wrap">' +
            '<img class="video-thumb" src="' + esc(v.thumb) + '" alt="' + esc(v.alt) + '" width="1200" height="800" loading="lazy">' +
            '<div class="video-scrim" aria-hidden="true"></div>' +
            '<div class="video-pills">' +
              '<span class="video-badge">' + esc(v.regionLabel) + '</span>' +
              '<span class="video-badge">' + esc(v.format) + '</span>' +
            '</div>' +
            '<span class="video-play" aria-hidden="true">' + ICON_PLAY + '</span>' +
          '</div>' +
          '<div class="video-body">' +
            '<h3 class="video-title">' + esc(v.title) + '</h3>' +
            '<p class="video-sub">' + esc(v.creator) + '</p>' +
            '<span class="video-cta">Watch on YouTube &#x2197;</span>' +
          '</div>' +
        '</a>'
      );
    }).join('');
  }

  /* ── Filter Tabs & URL Hash Sync (#japan / #hawaii) ──────── */

  function parseHashFilter() {
    var h = String(window.location.hash || '').replace(/^#/, '').trim().toLowerCase();
    if (h === 'japan' || h === 'hawaii') return h;
    return 'all';
  }

  function applyFilter(nextFilter, updateHash) {
    activeFilter = (nextFilter === 'japan' || nextFilter === 'hawaii') ? nextFilter : 'all';

    var tabs = document.querySelectorAll('.filter-tab[data-filter]');
    for (var i = 0; i < tabs.length; i++) {
      var isActive = tabs[i].getAttribute('data-filter') === activeFilter;
      tabs[i].classList.toggle('is-active', isActive);
      tabs[i].setAttribute('aria-selected', isActive ? 'true' : 'false');
    }

    renderSpots();
    renderVideos();

    if (updateHash && window.history && window.history.replaceState) {
      var base = window.location.pathname + window.location.search;
      var target = activeFilter === 'all' ? base : (base + '#' + activeFilter);
      try {
        window.history.replaceState(null, '', target);
      } catch (e) {}
    }
  }

  function initFilters() {
    var tabs = document.querySelectorAll('.filter-tab[data-filter]');
    for (var i = 0; i < tabs.length; i++) {
      tabs[i].addEventListener('click', function () {
        applyFilter(this.getAttribute('data-filter'), true);
      });
    }

    window.addEventListener('hashchange', function () {
      var fromHash = parseHashFilter();
      if (fromHash !== activeFilter) {
        applyFilter(fromHash, false);
      }
    });

    applyFilter(parseHashFilter(), false);
  }

  /* ── Lightbox / Detail Modal ─────────────────────────────── */

  function findSpot(id) {
    for (var i = 0; i < SPOTS.length; i++) {
      if (SPOTS[i].id === id) return SPOTS[i];
    }
    return null;
  }

  function openModal(spotId, triggerEl) {
    var spot = findSpot(spotId);
    var modal = document.getElementById('spot-modal');
    var content = document.getElementById('modal-content');
    if (!spot || !modal || !content) return;

    lastFocusedEl = triggerEl || document.activeElement;

    var leftList = spot.detailsLeft.map(function (item) {
      return '<li>' + item + '</li>';
    }).join('');
    var rightList = spot.detailsRight.map(function (item) {
      return '<li>' + item + '</li>';
    }).join('');

    content.innerHTML = (
      '<div class="modal-hero-wrap">' +
        '<img class="modal-hero-img" src="' + esc(spot.image) + '" alt="' + esc(spot.alt) + '" width="1200" height="800">' +
      '</div>' +
      '<div class="modal-body">' +
        '<div class="modal-meta">' +
          '<span class="modal-pill">' + esc(spot.regionLabel) + ' &middot; ' + esc(spot.category) + '</span>' +
          '<span class="modal-pill is-price">' + esc(spot.price) + '</span>' +
          '<span class="modal-pill is-loc">' + esc(spot.location) + '</span>' +
        '</div>' +
        '<h2 id="modal-title">' + esc(spot.title) + '</h2>' +
        '<p class="modal-summary">' + esc(spot.summary) + '</p>' +
        '<div class="modal-grid">' +
          '<div class="modal-box">' +
            '<h3>' + esc(spot.detailsLeftTitle) + '</h3>' +
            '<ul>' + leftList + '</ul>' +
          '</div>' +
          '<div class="modal-box">' +
            '<h3>' + esc(spot.detailsRightTitle) + '</h3>' +
            '<ul>' + rightList + '</ul>' +
          '</div>' +
        '</div>' +
        '<div class="modal-callout">' + spot.callout + '</div>' +
        '<div class="modal-actions">' +
          '<a class="btn btn-primary" href="' + esc(spot.itineraryUrl) + '">' + esc(spot.itineraryLabel) + ' &rarr;</a>' +
          '<button type="button" class="btn" data-modal-close>Close (Esc)</button>' +
        '</div>' +
      '</div>'
    );

    modal.hidden = false;
    document.body.classList.add('modal-open');

    var panel = modal.querySelector('.modal-panel');
    if (panel) panel.focus();
  }

  function closeModal() {
    var modal = document.getElementById('spot-modal');
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    document.body.classList.remove('modal-open');
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
    lastFocusedEl = null;
  }

  function initModal() {
    var spotsRoot = document.getElementById('spots-root');
    if (spotsRoot) {
      spotsRoot.addEventListener('click', function (e) {
        var card = e.target.closest('.spot-card[data-spot-id]');
        if (!card) return;
        openModal(card.getAttribute('data-spot-id'), card);
      });

      spotsRoot.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        var card = e.target.closest('.spot-card[data-spot-id]');
        if (!card) return;
        e.preventDefault();
        openModal(card.getAttribute('data-spot-id'), card);
      });
    }

    var modal = document.getElementById('spot-modal');
    if (modal) {
      modal.addEventListener('click', function (e) {
        if (e.target.closest('[data-modal-close]')) {
          closeModal();
        }
      });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeModal();
      }
    });
  }

  /* ── Boot ────────────────────────────────────────────────── */

  document.addEventListener('DOMContentLoaded', function () {
    initThemeToggle();
    initFilters();
    initModal();
  });
})();
