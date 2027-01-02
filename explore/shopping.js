(function () {
  'use strict';

  var STORAGE_THEME = 'travel-theme';
  var VALID_DESTS = ['japan', 'hawaii', 'korea', 'europe'];

  var ICON_SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path></svg>';
  var ICON_MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>';

  var DESTINATIONS = {
    japan: {
      slug: 'japan',
      label: 'Japan',
      pageTitle: 'Watch-Free Japan 2027 Shopping Guide — Arbitrage, Wall Art & Cult Finds | Travel Guide',
      pageDesc: 'Watch-free May 2027 Japan shopping planner: verified 35-65% arbitrage across Issey Miyake, Sabae eyewear, pre-owned luxury, 1800s ukiyo-e, Japanese spirits, fountain pens, and cult BIFL upgrades.',
      eyebrow: 'May 2027 Japan Shopping Guide \u00b7 Tokyo, Hakone, Kyoto & Osaka',
      title: 'What to Bring Home from Japan',
      subtitle: 'Zero watches, zero raw denim, zero filler. Audited 35\u201365% Japan arbitrage across value-holding design pieces, frame-worthy wall art, Japanese spirits, fountain pens, eyewear, and everyday BIFL upgrades.',
      storageCart: 'japan-nowatch-cart-v3',
      storageCap: 'japan-nowatch-cap-v3',
      fxRate: 160,
      costLabel: 'Japan Tax-Free Est.',
      costShort: 'JP',
      usLabel: 'Est. US Market Value',
      usShort: 'US',
      savedLabel: 'Instant Japan Arbitrage Saved',
      anchorLabel: 'Value-Hold & US Customs Check',
      footerMeta: 'May 2027 Watch-Free Japan Shopping Guide \u00b7 Prices estimated at \u00a5160/$1 post-refund \u00b7 Cart saved locally in your browser',
      drawerKicker: 'May 2027 Watch-Free Plan',
      drawerTitle: 'Your Japan Shopping Cart',
      defaultPreset: 'artifacts-2500',
      metaChips: [
        { text: 'FX Baseline: <strong>\u00a5160 / $1</strong> (2026\u201327 audit)' },
        { text: 'Nov 1, 2026 Tax-Free: <strong>Pay tax-in &middot; HND kiosk refund</strong>', alert: true },
        { text: 'Jumps: <a href="#sec-jp-style">Style &amp; Value</a> &middot; <a href="#sec-jp-art">Art &amp; Spirits</a> &middot; <a href="#sec-jp-daily">Pens &amp; Daily</a> &middot; <a href="#sec-traps">Traps</a> &middot; <a href="#sec-route">Route</a>' }
      ],
      caps: [
        { value: 850, label: '$850 High-ROI Haul' },
        { value: 1500, label: '$1,500 Style & Scent' },
        { value: 2500, label: '$2,500 Heirloom Cap' }
      ],
      filters: [
        { id: 'all', label: 'All Picks' },
        { id: 'holds-value', label: 'Holds Value' },
        { id: 'wall-art', label: 'Wall Art & Home' },
        { id: 'everyday', label: 'Everyday' },
        { id: 'spirits-kitchen', label: 'Spirits & Kitchen' }
      ],
      straightTalk: {
        image: 'explore/media/shopping/jp-ginza-taxfree.jpg',
        alt: 'Evening lights along Ginza Chuo-dori shopping district in Tokyo',
        caption: 'Ginza & HND T3 \u00b7 Nov 2026+ Rules',
        pill: 'Critical 2026\u20132027 Operational Rules',
        title: 'Nov 1, 2026 Tax-Free Overhaul + Air Canada Liquid Trap',
        lead: '<strong>Instant register tax-free ended Nov 1, 2026.</strong> All shopping math now assumes the Airport Refund Method: pay full 10% tax-in at checkout, scan your physical passport (<strong>\u00a55,000+ pre-tax</strong> per store/day), and claim ~7.5\u20139.1% back at Haneda T3 kiosks <strong>before bag drop</strong>.',
        bullets: [
          '<strong>Good news on packing:</strong> The old consumables cap (\u00a5500k) and bulky sealed tamper-evident bags are <strong>abolished</strong> \u2014 consumables and general goods combine toward the same \u00a55,000 threshold. Just leave items unopened until after the kiosk gives a Green Check.',
          '<strong>Red-check warning:</strong> Luxury hauls near <strong>\u00a51,000,000 (~$6,250)</strong> frequently trigger physical inspection before bag drop. Missing or opened items void the <em>entire receipt\u2019s refund</em>.',
          '<strong>Air Canada 1-stop (<code>YYZ</code>/<code>YUL</code>) liquid trap:</strong> Do <strong>NOT</strong> buy airside duty-free bottles at Haneda T3 if connecting through Canada \u2014 transit/Preclearance checkpoints confiscate even sealed STEB bags! Buy all spirits in-city and pack inside checked luggage with inflatable bottle sleeves. Only use HND T3 airside duty-free on nonstop <code>HND \u2192 IAD</code>.',
          '<strong>US Customs cheat code:</strong> Original woodblock prints (<em>ukiyo-e</em>) enter at <strong>0% US duty</strong> (HTSUS 9702/9706). Joint-declaring couples get <strong>$1,600 duty-free</strong> + flat 3% overage; bottles \u226424% ABV (<em>Yamazaki Umeshu</em>) have <strong>no FAA 5L checked-bag cap</strong>.'
        ],
        foot: '<strong>Packing baseline:</strong> Petty knife &amp; full-size spirits in <em>checked luggage only</em>. Flat <em>ukiyo-e</em> prints, <em>Banzuke</em> sheet, Edo Kiriko glass, jewelry &amp; Sabae eyewear in your <em>carry-on</em>.'
      },
      sections: [
        {
          id: 'sec-jp-style',
          kicker: 'Section 1 \u00b7 Watch-Free Design, Eyewear & Heritage Leather',
          title: 'Holds Value, Eyewear & Non-Denim Design',
          desc: 'Without watches or raw denim, Japan\u2019s widest 35\u201360% spreads sit in Issey Miyake, AACD-licensed vintage LV/Celine/Bottega, Tsuchiya Kaban leather, Sabae optical craft, and Western-fit Montbell.',
          badge: '8 High-Spread Picks'
        },
        {
          id: 'sec-jp-art',
          kicker: 'Section 2 \u00b7 Uniquely Japanese Artifacts, Wall Art, Kitchen & Spirits',
          title: 'Samurai Artifacts, Wall Art, Kitchen & Spirits',
          desc: 'Unmistakably Japanese statement pieces ("like a sword, not a sword"): authentic Edo samurai tsuba, Kuniyoshi woodblocks, master Yosegi boxes, 24K hon-kintsugi, Seki Damascus folders, vintage B2 film posters, wooden masks, plus precision knives & real Japanese spirits.',
          badge: '18 Artifact & Bar Picks'
        },
        {
          id: 'sec-jp-daily',
          kicker: 'Section 3 \u00b7 Pens, Cult Scent, Beauty & Everyday BIFL',
          title: 'Pens, Japanese Scent, Skincare & Daily Upgrades',
          desc: 'Tactile heirloom pens, polite woody/tea fragrances 55\u201370% off US niche prices, non-FDA Japanese UV filters, Uji matcha rationing picks, and cult daily staples used every single week.',
          badge: '10 Cult & Daily Picks'
        }
      ],
      items: [
        // Section 1: Style, Luxury Vintage & Eyewear
        {
          id: 'issey-homme-plisse',
          section: 'sec-jp-style',
          tags: ['holds-value', 'everyday'],
          packType: 'carry',
          packBadges: [{ label: 'Holds Value', tone: 'is-hold' }, { label: 'Carry-On Safe', tone: '' }],
          title: 'Issey Miyake Homme Pliss\u00e9 Basics Trousers',
          where: 'Aoyama / Ginza / Shibuya Parco / Kyoto \u00b7 Restock 1st of Month',
          image: 'explore/media/shopping/jp-issey-pleats.jpg',
          alt: 'Issey Miyake Aoyama flagship storefront in Tokyo',
          badge: '58% Off \u00b7 #1 Style Buy',
          badgeTone: 'is-hold',
          jpPrice: 200,
          usPrice: 475,
          isValueAnchor: true,
          desc: 'JF150/JF550 Basics (\u00a535,200 tax-in \u2192 ~$200 post-refund vs. $475 US). Machine-washable, wrinkle-proof travel pants that regularly resell used on Grailed for $280\u2013$350.',
          tip: '<strong>Stock hack:</strong> Shelves sell out fast \u2014 hit Aoyama, Ginza, Shibuya Parco, or Kyoto at opening (check Matsuya Ginza / Isetan / Takashimaya too). Blazers run ~$425\u2013$455 vs. $910+ US.'
        },
        {
          id: 'bao-bao-tote',
          section: 'sec-jp-style',
          tags: ['holds-value', 'wall-art'],
          packType: 'carry',
          packBadges: [{ label: 'Holds Value', tone: 'is-hold' }, { label: 'Packs Flat', tone: '' }],
          title: 'Bao Bao Issey Miyake Lucent 6\u00d76 Tote',
          where: 'Aoyama / Ginza / Shibuya / Dept Stores',
          image: 'explore/media/shopping/jp-bao-bao.jpg',
          alt: 'Architectural luxury flagship facade in Minami-Aoyama Tokyo',
          badge: '60% Off US Retail',
          badgeTone: 'is-hold',
          jpPrice: 281,
          usPrice: 695,
          isValueAnchor: true,
          desc: 'Iconic geometric prism tote (\u00a549,500 tax-in \u2192 ~$281 post-refund vs. $695 US). Folds flat inside a carry-on and retains strong secondary demand.',
          tip: '<strong>Straight talk:</strong> Classic black, matte white, and seasonal earth tones vanish before afternoon. Check opening inventory across Ginza &amp; Shibuya counters.'
        },
        {
          id: 'vintage-luxury-bag',
          section: 'sec-jp-style',
          tags: ['holds-value'],
          packType: 'carry',
          packBadges: [{ label: 'Holds Value', tone: 'is-hold' }, { label: 'Carry-On Only', tone: '' }],
          title: 'Vintage LV, Celine or Bottega Veneta Bag',
          where: 'Komehyo / Brand Off / Ragtag \u00b7 Osaka Shinsaibashi Cluster',
          image: 'explore/media/shopping/jp-vintage-luxury.jpg',
          alt: 'Pre-owned vintage Louis Vuitton leather handbags on boutique display',
          badge: '20\u201340% Off US Resale',
          badgeTone: 'is-hold',
          jpPrice: 580,
          usPrice: 1050,
          isValueAnchor: true,
          desc: 'Range $300\u2013$1,500 (LV Speedy/Alma/Keepall, Celine Macadam/Box, pre-2019 woven Bottega Intrecciato). Japanese Rank AB grading is stricter than US resale platforms.',
          tip: '<strong>Osaka cheat code:</strong> If Tokyo feels picked over, hit the 5-minute <strong>Shinsaibashi triangle</strong> (Komehyo + Brand Off + ALLU + Ragtag) for calmer browsing and sharper tags.'
        },
        {
          id: 'tsuchiya-kaban',
          section: 'sec-jp-style',
          tags: ['holds-value', 'everyday'],
          packType: 'carry',
          packBadges: [{ label: 'Holds Value', tone: 'is-hold' }, { label: 'BIFL Leather', tone: '' }],
          title: 'Tsuchiya Kaban Tone Oilnume Leather Bag',
          where: 'Marunouchi / Shibuya / Kyoto Atelier',
          image: 'explore/media/shopping/jp-leather-bag.jpg',
          alt: 'Handcrafted full-grain brown leather everyday carry bag',
          badge: '45\u201350% Off \u00b7 Beats Porter',
          badgeTone: 'is-hold',
          jpPrice: 300,
          usPrice: 600,
          isValueAnchor: true,
          desc: 'Heirloom randoseru atelier full-grain Japanese leather: crossbody ~$300 (\u00a552.8k), daily tote ~$531 (\u00a593.5k), or Roll Pen Case ~$94 vs. $600\u2013$1,039 on their US global store.',
          tip: '<strong>Why it wins:</strong> Crushes the overpriced $456 nylon 2024+ Porter Tanker in both leather craft and utility-per-dollar. Minor early-2027 price bump still leaves huge savings.'
        },
        {
          id: 'kapital-nondenim',
          section: 'sec-jp-style',
          tags: ['holds-value', 'wall-art'],
          packType: 'carry',
          packBadges: [{ label: 'Holds Value', tone: 'is-hold' }, { label: 'Verify Tax-Free', tone: 'is-warn' }],
          title: 'Kapital Non-Denim Fleece/Coat + Frameable Bandana',
          where: 'Roppongi Hills / Kyoto (Check Tax-Free Before Paying!)',
          image: 'explore/media/shopping/jp-kapital-bandana.jpg',
          alt: 'Indigo dyed Japanese shibori craft textile pattern',
          badge: '45\u201355% Off \u00b7 Resells High',
          badgeTone: 'is-hold',
          jpPrice: 295,
          usPrice: 620,
          isValueAnchor: true,
          desc: 'Damask/Surf Fleece, Ring Coats &amp; Bone Knits ($255\u2013$483 vs. $550\u2013$1,000+ US). Bonus wall art: <strong>Fastcolor selvedge bandanas ($19\u2013$26)</strong> look insane floating-framed!',
          tip: '<strong>Catch:</strong> Skip basic graphic tees. Kapital Ebisu historically skipped tax-free processing \u2014 confirm passport refund eligibility at Roppongi Hills or Kyoto before checkout.'
        },
        {
          id: 'sabae-eyewear',
          section: 'sec-jp-style',
          tags: ['holds-value', 'everyday'],
          packType: 'carry',
          packBadges: [{ label: 'Daily Heirloom', tone: 'is-hold' }, { label: 'Day 1 \u2192 Final Night', tone: '' }],
          title: 'Sabae Artisanal Eyewear (Kaneko / Eyevan 7285 / Masunaga)',
          where: 'Minami-Aoyama Optical Triangle \u00b7 Tokyo',
          image: 'explore/media/shopping/glasses.jpg',
          alt: 'Handcrafted Sabae Japanese titanium and celluloid eyewear frames',
          badge: '35\u201350% Off Frames',
          badgeTone: 'is-hold',
          jpPrice: 340,
          usPrice: 620,
          isValueAnchor: true,
          desc: 'Hand-cured celluloid &amp; featherweight titanium from Fukui ($250\u2013$600 frames vs. $450\u2013$900+ US; add +$115\u2013$230 for custom Rx lenses). Worn 14 hrs/day for 5\u201310 years.',
          tip: '<strong>3n Start + 1n End hack:</strong> Bring your printed US Rx + PD on <strong>Day 1/2 in Aoyama</strong> \u2192 pick up finished glasses on your final Tokyo night (7\u201310 day lab window), or take frames same-day.'
        },
        {
          id: 'montbell-down',
          section: 'sec-jp-style',
          tags: ['everyday'],
          packType: 'carry',
          packBadges: [{ label: 'BIFL Utility #1', tone: 'is-hold' }, { label: 'Ask: Western Fit', tone: '' }],
          title: 'Montbell Western Fit Shell/Down + Travel UV Umbrella',
          where: 'Shibuya / Shinjuku South / Ebisu / Kyoto Flagships',
          image: 'explore/media/shopping/jp-montbell-jacket.jpg',
          alt: 'Japanese outdoor mountain down jacket and hiking gear',
          badge: '40\u201345% Off US',
          badgeTone: '',
          jpPrice: 210,
          usPrice: 390,
          desc: 'Plasma 1000 / Superior Down or Versalite Gore-Tex shell ($125\u2013$205 vs. $249\u2013$399 US) plus the unanimous cult Travel Sun Block 86g\u2013150g umbrella (~$38\u2013$44 vs. $65\u2013$75 US).',
          tip: '<strong>Fit rule:</strong> Standard Japanese sizing runs tight in chest &amp; sleeves \u2014 head straight to the flagship racks labeled <strong>\u201cWestern Fit.\u201d</strong>'
        },
        {
          id: 'onitsuka-asics',
          section: 'sec-jp-style',
          tags: ['holds-value', 'everyday'],
          packType: 'carry',
          packBadges: [{ label: 'Nippon Made Only', tone: 'is-hold' }, { label: 'Scarce >US 10.5', tone: 'is-warn' }],
          title: 'Onitsuka Tiger Nippon Made / JP-Excl. ASICS',
          where: 'Omotesando Flagship / Ginza / Harajuku ASICS',
          image: 'explore/media/shopping/onitsuka-sneakers.jpg',
          alt: 'Onitsuka Tiger flagship storefront in Omotesando Tokyo',
          badge: '45\u201355% Off Nippon Made',
          badgeTone: 'is-hold',
          jpPrice: 205,
          usPrice: 420,
          desc: 'Handcrafted Tottori leather Mexico 66 Deluxe ($188\u2013$219 vs. $350\u2013$520 US), or Japan-exclusive ASICS Gel-Kayano 14 / Gel-NYC ($94\u2013$125 vs. $150\u2013$190+ US).',
          tip: '<strong>Skip standard Mexico 66</strong> ($94 paper-thin sole tourist uniform). Above US Men\u2019s 10.5\u201311 sells out fast; never break in new shoes mid-trip.'
        },

        // Section 2: Uniquely Japanese Artifacts, Wall Art, Ceramics, Kitchen & Spirits
        {
          id: 'antique-wakizashi',
          section: 'sec-jp-art',
          tags: ['holds-value', 'wall-art'],
          packType: 'ship',
          packBadges: [{ label: '0% US Antique Duty', tone: 'is-hold' }, { label: '3\u20135 Wk Dealer Export', tone: 'is-warn' }],
          title: 'Authentic 1600s\u20131800s Edo Antique Wakizashi (Short Sword)',
          where: 'Day 3 Sat \u00b7 Ginza Seiyudo / Ginza Choshuya / Aoi Art (Yoyogi)',
          image: 'explore/media/shopping/jp-wakizashi-sword.jpg',
          alt: 'Authentic Edo-period Japanese antique wakizashi short sword and lacquer koshirae mounting',
          badge: '20\u201335% Off US Dealers \u00b7 0% Duty',
          badgeTone: 'is-hold',
          isArtDutyFree: true,
          jpPrice: 1800,
          usPrice: 2700,
          isValueAnchor: true,
          desc: 'Real NBTHK Hozon-papered 18\u201324\u2033 samurai sidearm ($1,200\u2013$1,800 plain shirasaya / $1,600\u2013$2,800 full koshirae). Inspecting the hamon &amp; unlisted drawer stock in person in Ginza beats guessing from flat online photos!',
          tip: '<strong>Export rule:</strong> Cannot fly home on your plane. Dealer files the 3\u20135 wk Bunkach\u014d export permit &amp; FedExes legally to your US door (+$100\u2013$250; 0% US antique duty). Browse 30 min at <strong>Ginza Seiyudo</strong> (daily 10\u20137) right beside their $380 tsuba!'
        },
        {
          id: 'samurai-tsuba',
          section: 'sec-jp-art',
          tags: ['holds-value', 'wall-art'],
          packType: 'checked',
          packBadges: [{ label: '0% US Antique Duty', tone: 'is-hold' }, { label: 'Checked Bag Only', tone: 'is-warn' }],
          title: 'Authentic 1700s\u20131800s Edo Samurai Tsuba (Sword Guard)',
          where: 'Day 3 Sat \u00b7 Ginza Seiyudo / Ginza Choshuya / Ginza Seikodo',
          image: 'explore/media/shopping/jp-samurai-tsuba.jpg',
          alt: 'Authentic Edo-period forged samurai iron tsuba sword guard',
          badge: 'No Sword Permit \u00b7 0% Duty',
          badgeTone: 'is-hold',
          isArtDutyFree: true,
          jpPrice: 380,
          usPrice: 750,
          isValueAnchor: true,
          desc: 'Literally \u201ca sword, without the sword.\u201d Genuine 200-year-old forged iron or shakud\u014d samurai handguard ($250\u2013$900) that mounts like museum sculpture in a desk easel or shadow box.',
          tip: '<strong>2027 Audit Catch:</strong> Antique Mall Ginza permanently closed \u2014 go to <strong>Ginza Seiyudo</strong> (daily 10\u20137) or <strong>Ginza Choshuya</strong>. Pack strictly in checked luggage (never carry-on!).'
        },
        {
          id: 'kuniyoshi-ukiyoe',
          section: 'sec-jp-art',
          tags: ['holds-value', 'wall-art'],
          packType: 'flat-carry',
          packBadges: [{ label: '0% US Duty!', tone: 'is-hold' }, { label: 'Flat Carry-On', tone: '' }],
          title: '1800s Kuniyoshi Samurai / Yokai Ukiyo-e Upgrade',
          where: 'Day 3 Sat \u00b7 Hara Shobo (2F) & Yamada Shoten (Jimbocho)',
          image: 'explore/media/shopping/jp-kuniyoshi-print.jpg',
          alt: 'Bold 1800s Utagawa Kuniyoshi samurai woodblock print on mulberry washi paper',
          badge: 'Museum Centerpiece \u00b7 0% Duty',
          badgeTone: 'is-hold',
          isArtDutyFree: true,
          jpPrice: 420,
          usPrice: 850,
          isValueAnchor: true,
          desc: 'Bold 1840s\u20131860s Utagawa Kuniyoshi warrior, dragon, or ghostly yokai sheet on original mulberry washi paper ($250\u2013$815 vs. $700\u2013$1,400 US galleries). Enters at 0% US duty (HTSUS 9702).',
          tip: '<strong>Never roll antique washi:</strong> Both Jimbocho dealers pack flat in archival cardboard for your carry-on (CLOSED Sun/Mon \u2014 go Day 3 Saturday!).'
        },
        {
          id: 'yosegi-master-box',
          section: 'sec-jp-art',
          tags: ['holds-value', 'wall-art'],
          packType: 'carry',
          packBadges: [{ label: 'Solid Muku-Zukuri', tone: 'is-hold' }, { label: 'Zero Nails / Paint', tone: '' }],
          title: 'Master-Signed 27-to-54-Step Hakone Yosegi Secret Box',
          where: 'Day 4 Sun \u00b7 Hatajuku (Kanazashi Woodcraft / Hamamatsuya)',
          image: 'explore/media/shopping/jp-yosegi-master.jpg',
          alt: 'Master-crafted Hakone Yosegi-zaiku solid natural-wood geometric secret puzzle box',
          badge: '35\u201345% Off US \u00b7 Master Signed',
          badgeTone: 'is-hold',
          jpPrice: 260,
          usPrice: 550,
          isValueAnchor: true,
          desc: 'Step up from $40 souvenir veneers to a signed master-craftsman 27- or 54-step Himitsu-bako secret puzzle box ($138\u2013$438 vs. $350\u2013$750+ US) crafted from solid natural colored woods.',
          tip: '<strong>Day 4 Hakone tip:</strong> Quick Bus Route K hop from Hakone-Yumoto to historic Hatajuku craft village (Kanazashi Woodcraft / Hamamatsuya) or Honma Yosegi Museum!'
        },
        {
          id: 'hon-kintsugi',
          section: 'sec-jp-art',
          tags: ['holds-value', 'wall-art', 'spirits-kitchen'],
          packType: 'carry',
          packBadges: [{ label: 'Real Urushi + 24K Gold', tone: 'is-hold' }, { label: 'Food-Safe Art', tone: '' }],
          title: 'Authentic Hon-Kintsugi Vessel (Real Urushi + 24K Gold)',
          where: 'Tsugu Tsugu (Ebisu / Asakusa / Kyoto) \u00b7 POJ Studio Kyoto',
          image: 'explore/media/shopping/jp-hon-kintsugi.jpg',
          alt: 'Ceramic vessel repaired with traditional urushi lacquer and 24-karat gold kintsugi seams',
          badge: '100% One-of-a-Kind',
          badgeTone: 'is-hold',
          jpPrice: 260,
          usPrice: 520,
          isValueAnchor: true,
          desc: 'Genuine ceramic sake cup or tea bowl repaired with natural tree-sap urushi lacquer and pure 24K gold dust ($150\u2013$450) \u2014 NOT fake epoxy/brass tourist craft.',
          tip: '<strong>Verify before buying:</strong> Ask explicitly for \u201chon-kintsugi (natural urushi + pure gold)\u201d so it is 100% food-safe and holds real craft value.'
        },
        {
          id: 'damascus-folder',
          section: 'sec-jp-art',
          tags: ['holds-value', 'everyday'],
          packType: 'checked',
          packBadges: [{ label: 'Katana-Lineage Steel', tone: 'is-hold' }, { label: 'Checked Bag ONLY!', tone: 'is-warn' }],
          title: 'Mcusta Seki Damascus / Nagao Aogami Higonokami',
          where: 'Ginza Kikufuji \u00b7 Kappabashi \u00b7 Tower Knives Osaka',
          image: 'explore/media/shopping/jp-damascus-folder.jpg',
          alt: 'Hand-forged Japanese Higonokami folding pocket blade with traditional brass handle',
          badge: 'Forged in Seki / Miki',
          badgeTone: 'is-hold',
          jpPrice: 185,
          usPrice: 320,
          isValueAnchor: true,
          desc: 'Modern katana-lineage steel you can actually hold \u2014 33-layer VG-10 Damascus Mcusta \u201cKatana\u201d folder ($205\u2013$240) or genuine Nagao Kanekoma blue-paper-steel Damascus Higonokami ($95\u2013$165).',
          tip: '<strong>STRICT JAPAN LAW:</strong> Never carry a folding knife loose in your pocket in Japan (&gt;6 cm = arrest!). Keep shop-sealed in box \u2192 straight to hotel \u2192 checked bag ONLY!'
        },
        {
          id: 'b2-cinema-poster',
          section: 'sec-jp-art',
          tags: ['holds-value', 'wall-art'],
          packType: 'carry',
          packBadges: [{ label: 'Appreciating Art', tone: 'is-hold' }, { label: '22" Carry-On Tube', tone: '' }],
          title: 'Original Vintage Japanese B2 Cinema Poster',
          where: 'Day 3 Sat \u00b7 Jimbocho Poster Trio (Vintage / Yaguchi / @Wonder)',
          image: 'explore/media/shopping/vintage-poster.jpg',
          alt: 'Vintage Japanese movie poster artwork with bold retro typography',
          badge: 'Steps From Hara Shobo!',
          badgeTone: 'is-hold',
          jpPrice: 180,
          usPrice: 420,
          isValueAnchor: true,
          desc: 'Theater-issued 1970s\u201390s Japanese B2 movie posters (515\u00d7728mm, $63\u2013$450) \u2014 Kurosawa, Godzilla, Ghibli, or classic Hollywood-in-Japan with killer Japanese katakana typography.',
          tip: '<strong>Zero detour:</strong> Literally next door to Hara Shobo on Day 3 Sat! Bring cash for Yaguchi Shoten (est. 1918); rolls into a 22\u2033 rigid tube right inside your carry-on.'
        },
        {
          id: 'kitsune-noh-mask',
          section: 'sec-jp-art',
          tags: ['wall-art'],
          packType: 'carry',
          packBadges: [{ label: 'Dramatic Wall Art', tone: 'is-hold' }, { label: 'Sat\u2013Sun 1\u20136 PM Only!', tone: 'is-warn' }],
          title: 'Hand-Carved Wooden Kitsune / Noh Mask (or Tailor Toyo Sukajan)',
          where: 'Day 3 Sat \u00b7 Kamenya Omote (15m From Sumo!) \u00b7 Hinoya Ueno',
          image: 'explore/media/shopping/jp-kitsune-mask.jpg',
          alt: 'Traditional hand-carved Japanese wooden Noh theater mask',
          badge: '15 Min From Ryogoku Sumo',
          badgeTone: 'is-hold',
          jpPrice: 220,
          usPrice: 480,
          isValueAnchor: true,
          desc: 'Hand-crafted Japanese wooden Kitsune (fox) or vintage carved hinoki Hannya/Noh wall mask ($95\u2013$400) \u2014 OR a reversible embroidered Tailor Toyo Sukajan jacket ($375\u2013$500) you can wear &amp; hang!',
          tip: '<strong>Perfect Day 3 Sat fit:</strong> Kamenya Omote in Sumida is open <strong>SAT\u2013SUN ONLY 1\u20136 PM</strong> right near Ryogoku Kokugikan!'
        },
        {
          id: 'ukiyoe-1800s',
          section: 'sec-jp-art',
          tags: ['holds-value', 'wall-art'],
          packType: 'flat-carry',
          packBadges: [{ label: '0% US Duty!', tone: 'is-hold' }, { label: 'Flat Carry-On', tone: '' }],
          title: '1800s Edo/Meiji Ukiyo-e Woodblock Print',
          where: 'Day 3 Sat \u00b7 Hara Shobo / Yamada Shoten (Jimbocho)',
          image: 'explore/media/shopping/ukiyo-e.jpg',
          alt: 'Traditional 1800s Japanese ukiyo-e woodblock print',
          badge: '55\u201365% Off \u00b7 0% Duty',
          badgeTone: 'is-hold',
          isArtDutyFree: true,
          jpPrice: 150,
          usPrice: 420,
          isValueAnchor: true,
          desc: 'Real 1850s\u20131890s Kunisada, Yoshitoshi, Hiroshige II or 1920s\u201350s shin-hanga prints ($94\u2013$375 vs. $250\u2013$900+ US galleries). Itemized receipt qualifies for <strong>HTSUS 9702/9706 (0% duty)</strong>.',
          tip: '<strong>CLOSED Sun &amp; Mon!</strong> Visit <strong>Day 3 Saturday</strong> (Hara Shobo Tue\u2013Sat 11\u20136; Yamada Mon\u2013Sat 10:30\u20136:30). Bring home unframed in archival cardboard and custom-frame in the US.'
        },
        {
          id: 'sumo-banzuke',
          section: 'sec-jp-art',
          tags: ['wall-art'],
          packType: 'flat-carry',
          packBadges: [{ label: 'Best $3 Wall Art', tone: 'is-hold' }, { label: 'Flat Carry-On', tone: '' }],
          title: 'Official May 2027 Grand Sumo Banzuke Sheet',
          where: 'Day 3 Sat 2:15 PM \u00b7 Ryogoku Kokugikan Lobby Shop',
          image: 'explore/media/shopping/sumo-banzuke.jpg',
          alt: 'Official Japanese Grand Sumo Banzuke calligraphy ranking sheet',
          badge: '85\u201395% Off Shipped',
          badgeTone: 'is-hold',
          posterCrop: true,
          jpPrice: 3,
          usPrice: 22,
          desc: 'Official hand-calligraphed tournament ranking sheet (\u00a555\u2013\u00a5500 standard; ~$22 illustrated E-Banzuke). Fits an off-the-shelf US 18\u2033\u00d724\u2033 matted poster frame.',
          tip: '<strong>Buy immediately on entry at 2:15 PM</strong> \u2014 arena lobby stands routinely sell out before the final Makuuchi bouts end.'
        },
        {
          id: 'hakone-yosegi',
          section: 'sec-jp-art',
          tags: ['wall-art'],
          packType: 'carry',
          packBadges: [{ label: 'Zero Breakage', tone: 'is-hold' }, { label: 'Carry-On Safe', tone: '' }],
          title: 'Hakone Yosegi-zaiku 5-Sun Puzzle Box',
          where: 'Day 4 Sun 10:25 AM \u00b7 Hakone-Yumoto Station Arcade',
          image: 'explore/media/shopping/jp-hakone-yosegi.jpg',
          alt: 'Geometric Japanese wood marquetry yosegi-zaiku craft pattern',
          badge: '55\u201365% Off US',
          badgeTone: '',
          jpPrice: 40,
          usPrice: 110,
          desc: 'Authentic thin-shaved natural wood geometric marquetry Himitsu-bako (10\u201321 steps, \u00a54k\u2013\u00a58k / $25\u2013$50 vs. $90\u2013$130 US). Compact coffee-table conversation piece.',
          tip: '<strong>Spot real craft:</strong> Grab at <em>Hakone Maruyama</em> or <em>Hamamatsuya</em> 2 min from the Romancecar and verify the \u201cMade in Hakone\u201d stamp (not printed veneer).'
        },
        {
          id: 'edo-kiriko',
          section: 'sec-jp-art',
          tags: ['holds-value', 'wall-art', 'spirits-kitchen'],
          packType: 'carry',
          packBadges: [{ label: 'Bar-Cart Splurge', tone: 'is-plum' }, { label: 'Carry-On Only', tone: '' }],
          title: 'Edo Kiriko Hand-Cut Rocks Glass (1 pc)',
          where: 'Day 3 Sat \u00b7 Kagami Ginza / Hanashyo Nihonbashi',
          image: 'explore/media/shopping/jp-edo-kiriko.jpg',
          alt: 'Hand-cut Edo Kiriko Japanese crystal rocks glass with geometric facets',
          badge: '35\u201345% Off US',
          badgeTone: '',
          jpPrice: 160,
          usPrice: 310,
          desc: 'Imperial Household supplier crystal cut by hand ($125\u2013$280 per glass vs. $220\u2013$450+ US) inside a padded paulownia <em>kiribako</em> box. Buy 1\u20132 anchor glasses, not a 6-pack.',
          tip: '<strong>Check guild seal:</strong> Verify the official Edo Kiriko craft sticker. Open Saturday (note Hanashyo is closed Mon). Always carry in your personal item.'
        },
        {
          id: 'tenugui-scroll',
          section: 'sec-jp-art',
          tags: ['wall-art'],
          packType: 'flat-carry',
          packBadges: [{ label: 'Zero-Glass Art', tone: 'is-hold' }, { label: 'Featherweight', tone: '' }],
          title: 'Hand-Dyed Tenugui + Cedar Hanging Rod',
          where: 'Day 5 Mon \u00b7 Eirakuya Kyoto / Kamawanu Shibuya',
          image: 'explore/media/shopping/kakejiku-scroll.jpg',
          alt: 'Minimalist Japanese hanging scroll cloth displayed against warm wood',
          badge: '50\u201355% Off US',
          badgeTone: '',
          jpPrice: 30,
          usPrice: 75,
          desc: 'Chusen-dyed Kyoto cotton art cloth mounted between magnetic cedar dowels ($22\u2013$41 vs. $65\u2013$85 US). Instant wall impact with zero glass or custom framing cost.',
          tip: '<strong>Packing win:</strong> Rolls up flat in a sweater and weighs ounces. Pair with an optional antique hanging scroll if browsing May 25 Tenjin-san.'
        },
        {
          id: 'tenjinsan-sake',
          section: 'sec-jp-art',
          tags: ['wall-art', 'spirits-kitchen'],
          packType: 'checked',
          packBadges: [{ label: 'Flea Market Jackpot', tone: 'is-hold' }, { label: 'Wrap in Checked Bag', tone: 'is-warn' }],
          title: 'Tenjin-san Vintage Ceramic Sake Set',
          where: 'Day 6 Tue 8\u201311 AM \u00b7 Kitano Tenmangu (25th Only!)',
          image: 'explore/media/shopping/ceramics.jpg',
          alt: 'Handcrafted Japanese glazed ceramic sake vessels and cups',
          badge: '50\u201370% Off Gallery',
          badgeTone: 'is-hold',
          jpPrice: 25,
          usPrice: 120,
          desc: '1,000-stall once-a-month Kyoto market: vintage Kutani, Arita &amp; Kiyomizu tokkuri + ochoko sets (\u00a51.5k\u2013\u00a55k cash vs. $150\u2013$350+ new gallery sets).',
          tip: '<strong>Cash tip:</strong> Bring \u00a510k\u2013\u00a515k cash and inspect rims in sunlight for hairline cracks. Ship inside big suitcase via Day 9 Fri AM Yamato Leg #2!'
        },
        {
          id: 'petty-knife',
          section: 'sec-jp-art',
          tags: ['spirits-kitchen', 'everyday'],
          packType: 'checked',
          packBadges: [{ label: 'Free Kanji Engraving', tone: 'is-hold' }, { label: 'Checked Bag ONLY', tone: 'is-danger' }],
          title: '135\u2013150mm Hand-Forged Petty / Ko-Bunka Knife',
          where: 'Day 5 Mon Aritsugu Kyoto \u00b7 Day 7 Wed Tower Knives Osaka',
          image: 'explore/media/shopping/chef-knife.jpg',
          alt: 'Hand-forged Japanese petty kitchen knife with wooden wa-handle',
          badge: '35\u201345% Off \u00b7 Complements MAC',
          badgeTone: 'is-hold',
          jpPrice: 115,
          usPrice: 200,
          desc: 'Fills every citrus, garlic, bar-garnish &amp; precision gap left by a full-size 8\u2033 MAC chef knife ($75\u2013$156 vs. $140\u2013$260+ US). Free live kanji engraving included.',
          tip: '<strong>Skip Kappabashi!</strong> 70% of Kappabashi closes Sundays. Hit Aritsugu (8 min from Ace Hotel, open daily) or Tower Knives Osaka (right by Day 7 food tour) to test-cut veggies first.'
        },
        {
          id: 'copper-oroshigane',
          section: 'sec-jp-art',
          tags: ['spirits-kitchen', 'everyday'],
          packType: 'carry',
          packBadges: [{ label: 'Packs Flat (~200g)', tone: 'is-hold' }, { label: '30+ Yr BIFL', tone: '' }],
          title: 'Hand-Punched Copper Oroshigane Grater',
          where: 'Day 5 Mon Aritsugu (Nishiki) \u00b7 Day 7 Wed Doguyasuji',
          image: 'explore/media/shopping/jp-copper-grater.jpg',
          alt: 'Traditional hammered Japanese copper kitchenware',
          badge: '40\u201350% Off US',
          badgeTone: '',
          jpPrice: 45,
          usPrice: 95,
          desc: 'Tin-lined hand-chiseled copper grater ($31\u2013$75 vs. $60\u2013$130+ US) that shreds silky ginger, garlic, daikon &amp; zest without bruising cells. Crushes bulky Yukihira pans.',
          tip: '<strong>Bonus stop:</strong> Pair with a palm-sized <strong>Iwachu cast-iron Furin wind chime</strong> ($14\u2013$28 vs. $45\u2013$85 US) at Doguyasuji or Kyoto craft shops.'
        },
        {
          id: 'yamazaki-umeshu',
          section: 'sec-jp-art',
          tags: ['spirits-kitchen', 'holds-value'],
          packType: 'checked',
          packBadges: [{ label: 'NO FAA 5L Cap (20%)', tone: 'is-hold' }, { label: 'Air Canada YYZ Alert', tone: 'is-danger' }],
          title: 'Yamazaki Cask-Aged Umeshu (Rich Amber)',
          where: 'Liquor Mountain / Bic Camera / DonKi (HND Only If Nonstop!)',
          image: 'explore/media/shopping/jp-umeshu.jpg',
          alt: 'Amber Japanese plum liqueur umeshu poured over ice',
          badge: '#1 Arbitrage (3\u20135\u00d7 Cheaper)',
          badgeTone: 'is-hold',
          isAlcohol: true,
          jpPrice: 38,
          usPrice: 150,
          desc: '750ml / 20% ABV finished in toasted Yamazaki whisky casks (\u00a55,180 HND duty-free / \u00a55.5k\u2013\u00a57.5k retail vs. $120\u2013$180+ US). Drinks like liquid velvet over one large rock.',
          tip: '<strong>Transit trap:</strong> At 20% ABV it has <strong>NO FAA 5L checked-bag limit</strong>. Connecting via <code>YYZ</code>/<code>YUL</code> on Air Canada? Buy in-city and pack in checked bag \u2014 skip airside duty-free!'
        },
        {
          id: 'jp-spirits-trio',
          section: 'sec-jp-art',
          tags: ['spirits-kitchen', 'holds-value'],
          packType: 'checked',
          packBadges: [{ label: 'Checked Bag Sleeves', tone: 'is-warn' }, { label: '~$3\u2013$4 CBP Duty', tone: '' }],
          title: 'Spirits Trio: Ichiro\u2019s White + Nikka FTB + Hibiki BC',
          where: 'Liquors Hasegawa (Tokyo Stn) \u00b7 Liquor Mountain Ginza 777',
          image: 'explore/media/shopping/japanese-whisky.jpg',
          alt: 'Curated bottles of Japanese whisky on wooden bar shelf',
          badge: '55\u201365% Off US Grey Mkt',
          badgeTone: 'is-hold',
          isAlcohol: true,
          jpPrice: 155,
          usPrice: 395,
          desc: 'Ichiro\u2019s Malt &amp; Grain White ($27) + Nikka From The Barrel 500ml ($23) + JP-only Hibiki <em>Blender\u2019s Choice</em> ($105). Optional swap/add: <strong>Ki No Bi Sei / Tea</strong> ($37).',
          tip: '<strong>Closed-day catch:</strong> <em>The House of Ki No Bi</em> Kyoto is <strong>CLOSED Mon/Tue</strong> (Days 5\u20136!). Grab Ki No Bi variants at Liquor Mountain instead. Taste rare pours at Hasegawa first!'
        },

        // Section 3: Pens, Scent, Beauty & Everyday BIFL
        {
          id: 'sailor-pro-gear',
          section: 'sec-jp-daily',
          tags: ['holds-value', 'everyday'],
          packType: 'carry',
          packBadges: [{ label: 'Holds Value', tone: 'is-hold' }, { label: 'Test Nib First', tone: '' }],
          title: 'Sailor Professional Gear 21K Gold Nib (Mint Used)',
          where: 'Kingdom Note (Shinjuku) \u00b7 Ancora (Ginza)',
          image: 'explore/media/shopping/jp-sailor-pen.jpg',
          alt: 'Close-up macro view of an engraved gold fountain pen nib',
          badge: '45\u201365% Off US Retail',
          badgeTone: 'is-hold',
          isValueAnchor: true,
          jpPrice: 165,
          usPrice: 420,
          desc: 'Widest fountain pen arbitrage left after 2025\u201326 hikes: mint graded pre-owned ($115\u2013$188 at Kingdom Note) or new ($219\u2013$250) vs. $392\u2013$550+ US.',
          tip: '<strong>Must test in-store:</strong> Sailor 21K nibs give crisp \u201cpencil-like\u201d feedback \u2014 try Kingdom Note\u2019s testable trays before deciding vs. Pilot\u2019s glassy smoothness.'
        },
        {
          id: 'pilot-custom-823',
          section: 'sec-jp-daily',
          tags: ['holds-value', 'everyday'],
          packType: 'carry',
          packBadges: [{ label: '80\u201390% Resale', tone: 'is-hold' }, { label: 'Lifetime Desk Grail', tone: '' }],
          title: 'Pilot Custom 823 (14K #15 Vacuum Filler)',
          where: 'Kingdom Note / Itoya Ginza / Maruzen Nihombashi',
          image: 'explore/media/shopping/fountain-pen.jpg',
          alt: 'Pilot Custom gold-nib fountain pen on desk',
          badge: '32\u201345% Off US MSRP',
          badgeTone: 'is-hold',
          isValueAnchor: true,
          jpPrice: 313,
          usPrice: 456,
          desc: 'Post-Oct 2025 Japan MSRP (\u00a555,000 \u2192 ~$313 tax-free; used ~$215\u2013$250) vs. $456 US street / $570 2027 MSRP. Hunt the JDM-exclusive Clear Demonstrator!',
          tip: '<strong>Straight talk:</strong> Maruzen Nihombashi is calmer than Itoya Ginza with identical selection. Skip standard 18K Pilot Capless ($188 JP vs. $192 US street).'
        },
        {
          id: 'kakimori-ink-nib',
          section: 'sec-jp-daily',
          tags: ['wall-art', 'everyday'],
          packType: 'carry',
          packBadges: [{ label: '60%+ Nib Savings', tone: 'is-hold' }, { label: 'Reserve Early', tone: 'is-warn' }],
          title: 'Kakimori Custom Ink Mix + Brass Dip Nib',
          where: 'Kuramae, Tokyo \u00b7 Book Inkstand Online Ahead',
          image: 'explore/media/shopping/jp-kakimori-ink.jpg',
          alt: 'Artisan glass fountain pen ink bottles and studio nibs',
          badge: 'Couple Experience + Nib',
          badgeTone: '',
          jpPrice: 52,
          usPrice: 105,
          desc: 'Mix a bespoke couple\u2019s Japan-trip ink (\u00a55,500 / ~$34) plus Kakimori\u2019s cult solid brass/steel dip nib ($14\u2013$21 vs. $48\u2013$65 US!). Fits any \u00a5500 Tachikawa holder.',
          tip: '<strong>Book early:</strong> Custom ink mixing slots fill weeks ahead. Pair optional Kyoto/Tokyo Station Traveler\u2019s Factory LE covers ($30\u2013$34 vs. $100+ eBay) if you journal.'
        },
        {
          id: 'jp-scent-trio',
          section: 'sec-jp-daily',
          tags: ['wall-art', 'everyday'],
          packType: 'carry',
          packBadges: [{ label: '50ml Carry-On Safe', tone: '' }, { label: 'Zero TSA Risk Incense', tone: 'is-hold' }],
          title: 'J-Scent 50ml + Kitowa Hinoki + Shoyeido/Lisn Incense',
          where: 'Tsutaya Daikanyama \u00b7 Shoyeido & Lisn (Kyoto)',
          image: 'explore/media/shopping/jp-incense-scent.jpg',
          alt: 'Minimalist Japanese incense sticks glowing softly beside ceramic holder',
          badge: '55\u201370% Off US Niche',
          badgeTone: 'is-hold',
          jpPrice: 85,
          usPrice: 235,
          desc: 'J-Scent <em>Yawahada</em>/<em>Wood Flake</em> EDP ($30 vs. $95\u2013$110 US), Kitowa Hinoki bath/incense ($39 vs. $85+), and Shoyeido/Lisn Kyoto sticks ($16 vs. $40+).',
          tip: '<strong>Splurge option:</strong> Testing <strong>Le Labo Gaiac 10</strong> (Tokyo excl., 50ml $233 vs. $398 US + 20% off year-round US refills!)? Spray wrists and wait 4 hours before buying.'
        },
        {
          id: 'needles-kijima',
          section: 'sec-jp-daily',
          tags: ['holds-value', 'everyday'],
          packType: 'carry',
          packBadges: [{ label: 'Non-Denim Upgrade', tone: 'is-hold' }, { label: 'Check Ragtag Used', tone: '' }],
          title: 'Needles Track / H.D. Pants + Kijima Takayuki Cap',
          where: 'Nepenthes Shibuya \u00b7 Daikanyama / H.W. Dog',
          image: 'explore/media/shopping/jp-streetwear-cap.jpg',
          alt: 'Independent Japanese fashion boutique street in Tokyo',
          badge: '45\u201355% Off US',
          badgeTone: 'is-hold',
          jpPrice: 210,
          usPrice: 450,
          desc: 'Needles Poly Smooth or H.D. Fatigue pants ($125\u2013$150 vs. $250\u2013$335 US) paired with a Kijima Takayuki or H.W. Dog heritage cap ($63\u2013$81 vs. $105\u2013$250 US).',
          tip: '<strong>Backup hunt:</strong> Sold out at Nepenthes? Hit Ragtag / Kindal / 2nd Street (Harajuku &amp; Shimokitazawa) for mint used Needles at $75\u2013$112.'
        },
        {
          id: 'jins-express',
          section: 'sec-jp-daily',
          tags: ['everyday'],
          packType: 'carry',
          packBadges: [{ label: '30\u201345 Min Ready', tone: 'is-hold' }, { label: 'Free Thin Aspheric', tone: '' }],
          title: 'JINS / Zoff Express Spare Rx or Sun Glasses',
          where: 'Shibuya / Shinjuku / Ginza',
          image: 'explore/media/shopping/jp-jins-eyewear.jpg',
          alt: 'Modern JINS eyewear retail storefront with frames neatly displayed',
          badge: '60\u201375% Off Complete',
          badgeTone: 'is-hold',
          jpPrice: 65,
          usPrice: 210,
          desc: 'Complete frame + lenses ($34\u2013$99 vs. $140\u2013$350+ US). <strong>JINS includes thin 1.60/1.67 aspheric lenses free</strong> \u2014 massive savings for strong prescriptions or clip-on sunnies.',
          tip: '<strong>Order early if custom:</strong> High astigmatism or polarized tints take ~7 days \u2014 visit Day 1\u20132 so pickup lands cleanly on your final Tokyo night.'
        },
        {
          id: 'matcha-chasen',
          section: 'sec-jp-daily',
          tags: ['spirits-kitchen', 'everyday'],
          packType: 'carry',
          packBadges: [{ label: 'Rationing Limits', tone: 'is-warn' }, { label: 'Carry-On Safe', tone: '' }],
          title: 'Ceremonial Uji Matcha + Takayama Bamboo Chasen',
          where: 'Day 5\u20136 \u00b7 Ippodo Kyoto Main (10 AM) / Nara',
          image: 'explore/media/shopping/matcha-pack.jpg',
          alt: 'Ceremonial green Uji matcha tea powder with carved bamboo chashaku scoop',
          badge: '45\u201355% Off US',
          badgeTone: '',
          jpPrice: 55,
          usPrice: 115,
          desc: '1\u20132 fresh tins ($16\u2013$34 ea, drink within 60 days) + authentic Nara-split 80\u2013100 prong <strong>Takayama whisk</strong> ($22\u2013$38 vs. $50\u2013$75 US; avoids brittle knockoffs).',
          tip: '<strong>Shortage alert:</strong> Kyoto spring harvest rationing limits buyers to 1 tin per blend at Ippodo/Marukyu. Open Mon May 24 &amp; Tue May 25 at 10 AM!'
        },
        {
          id: 'snowpeak-nintendo',
          section: 'sec-jp-daily',
          tags: ['wall-art', 'everyday'],
          packType: 'carry',
          packBadges: [{ label: 'Limit 1/pp Uji', tone: 'is-warn' }, { label: 'Featherweight', tone: '' }],
          title: 'Snow Peak Titanium Mugs + Nintendo Museum Exclusives',
          where: 'Shibuya / Harajuku \u00b7 Day 7 Wed 10 AM Uji Bonus Stage',
          image: 'explore/media/shopping/jp-nintendo-snowpeak.jpg',
          alt: 'Nintendo Museum in Uji Kyoto famous for limited-edition exclusives',
          badge: '45\u201380% Off Resale',
          badgeTone: '',
          jpPrice: 62,
          usPrice: 135,
          desc: '2\u00d7 Snow Peak Ti-Single 450ml mugs ($44 vs. $70 US; Double-Wall $31\u2013$38) + small Uji exclusives (pins, mugs, hanafuda $6\u2013$13 vs. $30\u2013$65 eBay).',
          tip: '<strong>Giant Cushion hack:</strong> Want the \u00a511,000 ($69) SNES/N64 giant cushion? Pack a <strong>\u00a5110 Daiso 80\u00d7100cm vacuum bag</strong> to flatten it into your Day 9 Yamato bag!'
        },
        {
          id: 'cult-beauty-top5',
          section: 'sec-jp-daily',
          tags: ['everyday'],
          packType: 'checked',
          packBadges: [{ label: 'Non-FDA UV Filters', tone: 'is-hold' }, { label: 'Cap 1\u20132 Fino Tubs', tone: '' }],
          title: 'Top-5 Cult Beauty (Bior\u00e9/Anessa, Melano CC, Fino, Rohto)',
          where: 'Matsumoto Kiyoshi / Welcia / @cosme Tokyo',
          image: 'explore/media/shopping/jp-cult-beauty.jpg',
          alt: 'Cosmetics shelves inside flagship beauty megastore in Tokyo',
          badge: '50\u201365% Off Importers',
          badgeTone: 'is-hold',
          jpPrice: 48,
          usPrice: 118,
          desc: 'Bior\u00e9 UV ($5) &amp; Anessa Milk ($17) next-gen UV filters, Melano CC ($7), Fino/Tsubaki hair mask ($5\u2013$7), plus featherweight Rohto/Heroine Make/Canmake ($14).',
          tip: '<strong>Big splurge alt:</strong> <strong>SK-II Facial Treatment Essence 230ml</strong> is ~$136\u2013$150 net vs. $245\u2013$260 US (~$100 saved). Skip heavy liquid shampoos &amp; bulk 32-pk sheet masks!'
        },
        {
          id: 'everyday-bifl-top5',
          section: 'sec-jp-daily',
          tags: ['everyday'],
          packType: 'carry',
          packBadges: [{ label: 'Zero-Regret BIFL', tone: 'is-hold' }, { label: 'Great Gifts', tone: '' }],
          title: 'Top-5 Everyday BIFL (Green Bell, Shupatto, Wpc., Imabari, Zojirushi)',
          where: 'Loft / Hands / Imabari Aoyama / Bic Camera',
          image: 'explore/media/shopping/imabari-towels.jpg',
          alt: 'Plush folded Imabari cotton towels certified for absorbency',
          badge: '45\u201355% Off US',
          badgeTone: 'is-hold',
          jpPrice: 86,
          usPrice: 178,
          desc: 'Seki Green Bell G-1205 clippers ($11), Marna Shupatto 1-sec eco bag ($14), Wpc. IZA blackout umbrella ($25), Imabari face towels ($16), Zojirushi SM-ZA48 seamless mug ($20).',
          tip: '<strong>Smart cap:</strong> Limit Imabari bath towels to 1\u20132 max (bulky!). One stop at Loft/Hands clears \u00a55,000+ easily with zero sealed bags under Nov 2026 rules.'
        }
      ],
      presets: {
        'artifacts-2500': {
          cap: 2500,
          label: '$2.5k Japan Artifacts Dream Cart',
          ids: ['samurai-tsuba', 'kuniyoshi-ukiyoe', 'yosegi-master-box', 'hon-kintsugi', 'damascus-folder', 'b2-cinema-poster', 'kitsune-noh-mask', 'sumo-banzuke', 'petty-knife', 'yamazaki-umeshu', 'jp-spirits-trio', 'matcha-chasen', 'everyday-bifl-top5']
        },
        'couple-850': {
          cap: 850,
          label: '$850 High-ROI Couple Mix',
          ids: ['ukiyoe-1800s', 'sumo-banzuke', 'hakone-yosegi', 'edo-kiriko', 'tenugui-scroll', 'tenjinsan-sake', 'petty-knife', 'copper-oroshigane', 'yamazaki-umeshu', 'jp-spirits-trio', 'matcha-chasen']
        },
        'style-scent-1500': {
          cap: 1500,
          label: '$1.5k Style, Pens & Scent',
          ids: ['issey-homme-plisse', 'bao-bao-tote', 'sailor-pro-gear', 'kakimori-ink-nib', 'jp-scent-trio', 'montbell-down', 'onitsuka-asics', 'jins-express', 'cult-beauty-top5', 'everyday-bifl-top5']
        },
        'clear': { cap: null, label: 'Clear', ids: [] }
      },
      bonusTitle: 'Bonus Specialty Picks (Only If You Already Love the Hobby)',
      bonusDesc: 'Cut from the main cart so casual travelers skip distraction \u2014 kept here with exact verified pricing if you shoot mirrorless, spin vinyl, play golf, or chase audiophile gear.',
      bonusItems: [
        { title: 'Passive Audiophile IEMs & Headphones', badge: '30\u201350% Off', free: false, meta: 'e-Earphone (Akihabara / Osaka Nipponbashi) \u00b7 Fujiya Avic', desc: 'Sony IER-M9 ($838 new / $550+ used), IER-Z1R ($1,288 new / $850+ used), ATH-ADX5000 ($1,488 new). Zero voltage/language risk; audition in-store.' },
        { title: 'Used Pro Camera Lenses (NOT Bodies!)', badge: '$300\u2013$600 Saved', free: false, meta: 'Map Camera \u00b7 Shinjuku', desc: 'Sony 24-70 GM II ($1,365\u2013$1,560), Nikon Z 24-70 f/2.8 S ($1,110\u2013$1,250), Canon RF ($1,480\u2013$1,760). Note: Nikon USA refuses gray-market paid repairs.' },
        { title: 'Mizuno Pro 241/243/245 Forged Irons', badge: '$500\u2013$650 Saved', free: false, meta: 'Golf5 Prestige \u00b7 Shinjuku / Nihonbashi', desc: 'Hiroshima-forged 6-pc #5\u2013PW (~$800\u2013$940 net vs. $1,399\u2013$1,500+ US). Test JDM shafts on launch monitor; off-the-rack sets only.' },
        { title: 'APFR Incense & Brass Stand / Shiro 40ml', badge: '50\u201365% Off', free: false, meta: 'Shimokitazawa / Tokyo Dept Stores', desc: 'Apotheke Fragrance incense ($17) + hand-hammered brass stand ($69 vs. $120\u2013$145 US). Shiro 40ml White Tea/Savon ($26\u2013$28); skip \u00a516k Shiro Perfume line.' },
        { title: 'Hareruya 2 Pok\u00e9mon Promos & Obi-Strip Vinyl', badge: 'Collectors', free: false, meta: 'Akihabara \u00b7 Disk Union Shibuya/Shinjuku', desc: 'JP-exclusive Pok\u00e9mon singles (10\u201330% off US import; skip bulk packs). Japanese vinyl pressings w/ obi strips (25\u201345% off Discogs+ship); carry-on flat only!' },
        { title: 'Kalita Tsubame Copper & Traveler\u2019s Factory LE', badge: 'Conditional', free: false, meta: 'Doguyasuji / Tokyo Stn & Kyoto', desc: 'Copper WDC-155/185 ($59\u2013$84 vs. $85\u2013$135 US; skip stainless!). Kyoto/Tokyo Stn leather covers ($30\u2013$34 vs. $100+ eBay) if you physically journal.' }
      ],
      trapsTitle: 'Skip These Traps (100% Ruthless Hard Cuts)',
      trapsDesc: 'Every item below burns money, luggage space, or vacation hours for zero or negative return in 2026\u20132027.',
      traps: [
        { title: '100V Heating & Motor Appliances', pill: 'Fire Hazard', desc: 'Balmuda toasters, Zojirushi/Tiger 100V rice cookers &amp; Panasonic Nanoe dryers suffer <strong>+44% overload</strong> on 120V US outlets (<code>(120/100)\u00b2 = 1.44\u00d7</code>). A safe 2000W+ step-down transformer weighs 20 lbs and kills all savings.', alt: 'Buy 120V US-market models at home; only pack dual-voltage 100\u2013240V gear.' },
        { title: 'Nintendo Switch 2 (Japan Retail Box)', pill: 'Region Locked', desc: 'Retail shelf boxes (\u00a549.9k\u2013\u00a559.9k) are <strong>hard-locked to Japanese UI, accounts, and eShop</strong> with zero English toggle. Multi-language boxes are resident-lottery only.', alt: 'Buy Switch 2 in the US; grab Uji Nintendo Museum exclusives instead.' },
        { title: 'Sony JDM Camera Bodies', pill: 'JP-Only Menus', desc: 'Domestic Alpha bodies (a7 IV, a7C II, a6700) ship with <strong>Japanese-only menus</strong>. Tourist international versions carry markups that kill savings; unofficial unlock hacks risk bricking.', alt: 'Buy mirrorless lenses at Map Camera \u2014 never Sony bodies.' },
        { title: 'Scalped Fujifilm X100VI & Ricoh GR IV', pill: '0% / Negative', desc: 'Walk-in MSRP stock is virtually nonexistent. Used X100VI trades at <strong>$1,525\u2013$1,930</strong> (vs. $1,599 US); post-Jan 2027 Ricoh GR IV hits <strong>$1,362\u2013$1,436</strong> (vs. $1,499\u2013$1,699 US) with zero warranty.', alt: 'Save hours and keep your US factory warranty.' },
        { title: 'Rimowa Luggage (~16% Off Myth)', pill: 'Poor ROI', desc: 'LVMH harmonized pricing: Essential Cabin (~$899 net) &amp; Original Cabin (~$1,405 net) save only <strong>15\u201317%</strong>. Dept-store 5% guest cards <strong>exclude Rimowa</strong>.', alt: 'Need an extra return bag? Buy a $95\u2013$140 Muji or Lojel spinner.' },
        { title: 'All-New Porter Tanker (2024+ Retail)', pill: '2\u00d7 Price Hike', desc: 'May 2024 relaunch nearly doubled prices: Daypack is <strong>\u00a580,300 ($456)</strong>, Helmet Bag <strong>\u00a573,700 ($419)</strong> for unpadded nylon with no laptop false bottom.', alt: 'Buy Tsuchiya Kaban leather ($300+) or mint pre-2024 Tanker used ($95\u2013$175).' },
        { title: 'Amore Vintage & Vintage Qoo', pill: 'IG Markup', desc: 'TikTok-famous staging comes with a brutal <strong>25\u201350% curation tax</strong> \u2014 standard LV, Celine &amp; Cartier routinely match or exceed US resale prices.', alt: 'Start at Komehyo, Brand Off, ALLU &amp; Ragtag (Shinsaibashi especially!).' },
        { title: 'Standard Pilot Capless 18K & Platinum New', pill: 'Myth Busted', desc: 'Post-hike Pilot Capless 18K is <strong>$188 JP vs. $192 US street</strong> \u2014 saving $4 forfeits US warranty. New Platinum #3776 Ver. 2.0 trails Sailor Pro Gear value.', alt: 'Buy Sailor 21K, Pilot 823, JDM Steel Capless, or used #3776 ($90\u2013$125).' },
        { title: 'Super Potato (Akihabara Retro)', pill: 'Tourist Trap', desc: 'Prices routinely <strong>beat US eBay</strong>; region locks also block Famicom/SFC/N64/PS1/PS2/3DS imports (only GB/GBA/DS/Switch 1 are region-free).', alt: 'Browse 15 min, then hunt Surugaya, Book Off &amp; Nakano Broadway.' },
        { title: 'Human Made, Std. Mexico 66 & NB USA', pill: 'Negative Spread', desc: 'Human Made tees are picked clean by resellers with a hype tax. Std. Mexico 66 ($94) has a thin zero-support sole; NB Made in USA/UK often costs <strong>more</strong> than US retail.', alt: 'Target Issey Miyake, Kapital fleece, Onitsuka Nippon Made &amp; NB TDS.' },
        { title: 'Scalped Yamazaki 18 / Hibiki 21', pill: '0% to Negative', desc: 'Secondary shops charge <strong>\u00a585k\u2013\u00a5180k ($530\u2013$1,125)</strong> vs. $660\u2013$900 US Costco/state-control drops.', alt: 'Sip a \u00a53.5k\u2013\u00a55k bar pour (or enter the Yamazaki Distillery lottery!).' },
        { title: 'Heavy Bulky Low-ROI Objects', pill: 'Deadweight', desc: '<strong>Nambu Tekki teapot</strong> (1.2\u20131.8 kg, enamel-lined can\u2019t boil), <strong>Yoshikawa Yukihira pan</strong> (luggage hog for $25), <strong>Hasami stoneware</strong>, Western rock vinyl, bulk sheet masks &amp; liquid shampoos.', alt: 'Pack copper oroshigane, Iwachu chime, Fino mask &amp; featherweight Shupatto.' }
      ],
      routeTitle: 'Zero-Zigzag Route-Locked Shopping Map (May 20\u201330, 2027)',
      routeDesc: 'Every flagship and craft stop below sits directly on your locked Japan itinerary with verified open/closed days.',
      routeHeaders: ['Trip Day & Base', 'Exact Verified Stops', 'Closed-Day & Packing Notes'],
      routeRows: [
        { col1: '<strong>Day 1 (Thu, May 20)</strong><br>Shibuya / Aoyama', col2: 'Minami-Aoyama optical triangle (<em>Kaneko, Eyevan 7285, Masunaga</em>) + Imabari Towel &middot; Issey Miyake &middot; Snow Peak &middot; Disk Union Shibuya &middot; JINS', col3: 'Order Sabae Rx lenses early (7\u201310 day lab window!). Grab 2\u00d7 \u00a5110 Daiso 80\u00d7100cm vacuum bags if eyeing the Nintendo cushion.' },
        { col1: '<strong>Day 3 (Sat, May 22)</strong><br>East-Central Axis', col2: '<strong>Jimbocho:</strong> Hara Shobo / Yamada Shoten (<em>Kuniyoshi ukiyo-e</em>) + Poster Trio (<em>B2 cinema posters</em>) &middot; <strong>Ginza:</strong> Seiyudo / Choshuya (<em>Edo tsuba</em>), Kikufuji (<em>Damascus folder</em>), Kagami &amp; Liquor Mtn 777 &middot; <strong>Sumida/Ryogoku:</strong> Kamenya Omote (<em>wooden masks, Sat\u2013Sun 1\u20136</em>) &amp; 2:15 PM Banzuke sheet', col3: '<span class="status-pill is-warn">Hara Shobo CLOSED Sun/Mon!</span> Pack tsuba, blade &amp; spirits in checked luggage Sat night for Sun 8 AM Yamato Leg #1 to Kyoto.' },
        { col1: '<strong>Day 4 (Sun, May 23)</strong><br>Hakone', col2: '<strong>Hakone-Yumoto &amp; Hatajuku</strong> (Bus Route K \u2192 <em>Kanazashi Woodcraft / Hamamatsuya</em>): Master-signed 27\u201354-step Yosegi secret box', col3: 'Solid <em>muku-zukuri</em> wood craft; fits effortlessly inside your overnight daypack.' },
        { col1: '<strong>Day 5 (Mon, May 24)</strong><br>Kyoto (Ace Hotel)', col2: '<strong>Aritsugu</strong> (Nishiki): Petty knife + copper oroshigane &middot; <strong>POJ Studio / Tsugu Tsugu</strong> (<em>24K hon-kintsugi</em>) &middot; <strong>Eirakuya</strong>: tenugui + rod &middot; <strong>Ippodo Main</strong> (10\u20135): matcha + Takayama chasen', col3: '<span class="status-pill is-fail">House of Ki No Bi CLOSED Mon/Tue!</span> Buy Ki No Bi Sei/Tea at Liquor Mountain instead.' },
        { col1: '<strong>Day 6 (Tue, May 25)</strong><br>Kyoto &rarr; Nara', col2: '<strong>Kitano Tenmangu Tenjin-san</strong> (8\u201311 AM, 25th only!): vintage sake sets &middot; Nara Higashimuki backup Takayama chasen', col3: 'Bring \u00a510k\u2013\u00a515k cash for flea stalls. Pack wrapped ceramics into big suitcase tonight.' },
        { col1: '<strong>Day 7 (Wed, May 26)</strong><br>Uji &rarr; Osaka', col2: '<strong>10 AM Nintendo Museum Bonus Stage</strong> (small exclusives / cushion) &middot; <strong>Tower Knives Osaka</strong> (Shinsekai) &middot; <strong>Doguyasuji</strong> &middot; <strong>Shinsaibashi luxury cluster</strong> (Komehyo, Brand Off, ALLU, Ragtag)', col3: 'Load heavy/fragile Kansai haul (knives, ceramics, vacuumed cushion, bottles) into big bags for Fri AM Yamato Leg #2.' },
        { col1: '<strong>Day 10 (Sat, May 29)</strong><br>Final Tokyo Night', col2: 'Pick up finished Sabae Rx glasses &middot; <strong>Loft/Hands</strong> (BIFL) &middot; <strong>Matsumoto Kiyoshi / @cosme</strong> (Top-5 beauty) &middot; <strong>MEGA DonKi / Liquor Mtn</strong> final spirits + sleeves', col3: 'Keep all tax-free items <strong>unopened &amp; accessible</strong> near the top of checked bags for tomorrow\u2019s HND T3 kiosk!' },
        { col1: '<strong>Day 11 (Sun, May 30)</strong><br>Haneda T3 Departure', col2: '<strong>Pre-check-in automated Tax-Free Kiosk</strong> (before bag drop!) &middot; Airside TIAT Duty-Free <em>ONLY if nonstop HND \u2192 IAD</em>', col3: '<span class="status-pill is-fail">Air Canada YYZ/YUL: SKIP airside bottles!</span> Arrive 3 hrs early; declare >2L spirits honestly (~$3\u2013$6/extra bottle).' }
      ],
      rulesTitle: 'Japan Nov 2026+ Tax-Free, Packing & US Customs Quick Matrix',
      rulesDesc: 'Every departure rule verified for May 2027 travel from Haneda Terminal 3 back to DC (IAD / DCA / BWI).',
      rulesHeaders: ['Item / Category', 'Packing Method', 'Tax-Free & US Customs Rule'],
      rulesRows: [
        { col1: '<strong>Original Ukiyo-e Prints</strong> (pre-1927 / signed originals)', col2: '<span class="status-pill is-pass">Carry-On Flat</span>', col3: '<strong>0% US duty</strong> under HTSUS 9702 (original prints) / 9706 (antiques &gt;100 yrs). Ask shop for artist, title &amp; year on receipt.' },
        { col1: '<strong>Spirits &le;24% ABV</strong> (<em>Yamazaki Umeshu, sake</em>)', col2: '<span class="status-pill is-pass">Checked Sleeves</span>', col3: '<strong>NO FAA 5L cap!</strong> Counts toward 1L/pp (2L couple) CBP duty-free allowance; overage is only ~$3\u2013$6/bottle.' },
        { col1: '<strong>Spirits 24\u201370% ABV</strong> (<em>Whisky, Ki No Bi gin</em>)', col2: '<span class="status-pill is-warn">Checked (&le;5L/pp)</span>', col3: 'Factory-sealed only; max 5L/adult (10L/couple) checked. <strong>Skip airside HND T3 duty-free on 1-stop Air Canada!</strong>' },
        { col1: '<strong>Antique Wakizashi / Nihont\u014d (&ge;15 cm)</strong>', col2: '<span class="status-pill is-warn">Dealer Export Ship</span>', col3: 'Never bring to airport! Dealer secures 3\u20135 wk <em>Bunkach\u014d</em> export permit &amp; FedExes to US (+$100\u2013$250); <strong>0% US antique duty</strong> (HTSUS 9706).' },
        { col1: '<strong>Edo Tsuba, Petty Knife &amp; Folding Blades</strong>', col2: '<span class="status-pill is-fail">Checked ONLY</span>', col3: 'Keep blades shop-sealed in box in Japan (&gt;6 cm pocket carry = arrest!). Edo <em>tsuba</em> enter at <strong>0% US antique duty</strong> (HTSUS 9706), checked bag only.' },
        { col1: '<strong>Luxury Jewelry, Eyewear &amp; High-Ticket Bags</strong>', col2: '<span class="status-pill is-pass">Personal Item</span>', col3: 'Hauls near/above \u00a51M (~$6,250) often trigger <strong>Red Check</strong> inspection before bag drop \u2014 keep boxes &amp; receipts handy.' },
        { col1: '<strong>Matcha, Beauty, Incense &amp; BIFL</strong>', col2: '<span class="status-pill is-pass">No Sealed Bags!</span>', col3: 'Nov 2026 abolished sealed plastic bags &amp; \u00a5500k cap \u2014 just don\u2019t open/use consumables before clearing airport customs.' }
      ]
    },

    hawaii: {
      slug: 'hawaii',
      label: 'Hawaii',
      pageTitle: 'Hawaii Oct\u2013Nov 2027 Shopping Guide — Carry-On, USPS & USDA | Travel Guide',
      pageDesc: 'Carry-on-first Hawaii shopping guide (Oahu & Big Island) with verified local pricing, Oct-Nov 2027 USPS peak flat-rate box rules, alcohol/flammable bans, USDA Ag X-ray matrix, and tourist traps to skip.',
      eyebrow: 'Oct\u2013Nov 2027 Hawaii Shopping Guide \u00b7 O\u02bbahu & Big Island',
      title: 'What to Bring Home from Hawaii',
      subtitle: 'Carry-on first, zero ABC Store filler. Authentic local wall art, vintage aloha wear, real Big Island koa, 100% Kona/Ka\u02bb\u016b coffee, rare-groove vinyl, and real Oct\u2013Nov USPS Flat-Rate & USDA Ag rules.',
      storageCart: 'hawaii-shopping-cart-v1',
      storageCap: 'hawaii-shopping-cap-v1',
      fxRate: null,
      costLabel: 'Hawaii On-Island Est.',
      costShort: 'HI',
      usLabel: 'Mainland + Ship / Markup Comp',
      usShort: 'Comp',
      savedLabel: 'Shipping & Markup Saved',
      anchorLabel: 'Carry-On / USPS / USDA Check',
      footerMeta: 'Oct\u2013Nov 2027 Hawaii Shopping Guide \u00b7 Carry-on first + USPS Oct\u2013Nov peak flat-rate & USDA APHIS verified \u00b7 Separate cart saved locally',
      drawerKicker: 'Oct\u2013Nov 2027 Carry-On Plan',
      drawerTitle: 'Your Hawaii Shopping Cart',
      defaultPreset: 'carryon-450',
      metaChips: [
        { text: 'Baggage Strategy: <strong>Carry-On Only (+1 Optional USPS Box)</strong>' },
        { text: 'USPS Medium Box (Oct\u2013Nov Peak): <strong>$25.80 retail / $22.02 online</strong>', alert: true },
        { text: 'Jumps: <a href="#sec-hi-art">Art, Koa &amp; Jewelry</a> &middot; <a href="#sec-hi-food">Coffee &amp; Pantry</a> &middot; <a href="#sec-hi-cult">Vinyl &amp; USPS</a> &middot; <a href="#sec-traps">Traps</a> &middot; <a href="#sec-rules">USDA Matrix</a>' }
      ],
      caps: [
        { value: 450, label: '$450 Pure Carry-On' },
        { value: 800, label: '$800 + USPS Box' },
        { value: 1250, label: '$1,250 Heirloom Haul' }
      ],
      filters: [
        { id: 'all', label: 'All Picks' },
        { id: 'holds-value', label: 'Holds Value' },
        { id: 'wall-art', label: 'Wall Art & Home' },
        { id: 'everyday', label: 'Everyday' },
        { id: 'food-usps', label: 'Food, USPS & TSA' }
      ],
      straightTalk: {
        image: 'explore/media/shopping/hi-haleiwa-hero.jpg',
        alt: 'Sunny historic storefront street in Haleiwa Town on Oahu North Shore',
        caption: 'O\u02bbahu & Big Island \u00b7 Oct\u2013Nov 2027 Rules',
        pill: 'Critical Oct\u2013Nov 2027 Shipping, TSA & USDA Rules',
        title: 'Forget \u201c$18 USPS Box\u201d \u2014 Real Peak Rates, Bans & Kona Law',
        lead: '<strong>USPS raised Flat-Rate prices AND adds a Holiday Peak Surcharge Oct\u2013Jan</strong> right across your Oct\u2013Nov 2027 trip. Print labels online via Click-N-Ship or Pirate Ship to save ~$4/box \u2014 still way cheaper than $70\u2013$120+ in mainland + inter-island checked bag fees.',
        bullets: [
          '<strong>Real USPS Peak Box Rates:</strong> Small <strong>$14.65 retail / $12.95 online</strong> &middot; Medium <strong>$25.80 retail / $22.02 online</strong> &middot; Large <strong>$36.10 retail / $32.75 online</strong> (up to 70 lbs!). <em>12\u2033 vinyl LPs and 12\u2033\u00d718\u2033 prints do NOT fit flat inside a Medium box.</em>',
          '<strong>Strict USPS Federal Bans (Air):</strong> ZERO beverage alcohol (<code>18 U.S.C. \u00a7 1716</code>) AND zero flammable Class 3 liquids \u2014 including <strong>Jules + Gem 4 oz Reed Diffusers (70% ethyl alcohol!)</strong>, alcohol perfumes, and aerosol sunscreen.',
          '<strong>July 1, 2027 Kona Coffee Law:</strong> Regional blends must rise from 10% to <strong>51% Kona/Ka\u02bb\u016b</strong> \u2014 still skip ALL blends (49% filler!) and buy <strong>100% Kona or 100% Ka\u02bb\u016b whole bean</strong>.',
          '<strong>Big Island Sunscreen Law (Ord. 2022-081):</strong> Only mineral <strong>zinc oxide or titanium dioxide</strong> may be sold/used on Big Island reefs. Every departing bag at <code>HNL</code>/<code>KOA</code> clears mandatory USDA APHIS Ag X-ray.'
        ],
        foot: '<strong>Ala Moana Post Office</strong> (Suite 1006, Level 1 Ewa Wing): Mon\u2013Fri 9\u20135, Sat 9\u20134, closed Sun. Commercially sealed honey, coffee, chocolate &amp; sauces need NO extra USDA counter visit to mail!'
      },
      sections: [
        {
          id: 'sec-hi-art',
          kicker: 'Section 1 \u00b7 Flat Prints, Heritage Aloha, Koa & Jewelry',
          title: 'Wall Art, Vintage Aloha Wear, Koa & Heirlooms',
          desc: 'Museum-worthy local prints that tuck flat into a 22\u2033 carry-on, true vintage Made-in-Hawaii shirts, vetted Big Island curly koa, and anti-scam sunrise shell / pearl / heirloom gold picks.',
          badge: '8 Local Classics'
        },
        {
          id: 'sec-hi-food',
          kicker: 'Section 2 \u00b7 Single-Estate Coffee, Bean-to-Bar & Pantry',
          title: '100% Coffee, Craft Chocolate, Spirits & Pantry',
          desc: 'Zero blends, zero imported Mauna Loa nuts, zero mainland \u201cMaui Style\u201d chips. Every edible icon below is tagged by exact TSA carry-on vs. USPS Flat-Rate vs. Direct-Ship rule.',
          badge: '8 Edible Icons'
        },
        {
          id: 'sec-hi-cult',
          kicker: 'Section 3 \u00b7 Vinyl, Fragrance, Reef-Safe Beauty & Mail-Home',
          title: 'Rare-Groove Vinyl, Cult Carry & USPS Box Hack',
          desc: 'World-famous Honolulu soul/funk vinyl, alcohol-free TSA-safe island fragrance, Ord. 2022-081 reef sunscreen, 24-hr DonKi J/K-beauty, and the real Oct\u2013Nov USPS mail-home math.',
          badge: '8 Cult & Utility Picks'
        }
      ],
      items: [
        // Section 1: Art, Aloha Wear, Koa & Jewelry
        {
          id: 'hi-nick-kuchar',
          section: 'sec-hi-art',
          tags: ['wall-art'],
          packType: 'carry',
          packBadges: [{ label: 'Flat Carry-On', tone: 'is-hold' }, { label: 'Zero Postage', tone: '' }],
          title: 'Nick Kuchar 12\u2033\u00d718\u2033 Retro Surf Prints (Pair)',
          where: 'Kailua Flagship (Mon\u2013Sat 10\u20136, Sun 11\u20134) \u00b7 Moana Surfrider',
          image: 'explore/media/shopping/hi-surf-print.jpg',
          alt: 'Classic Waikiki Beach surfboards evoking retro Hawaiian surf travel posters',
          badge: '#1 Flat Wall Art',
          badgeTone: 'is-hold',
          jpPrice: 60,
          usPrice: 82,
          desc: 'Mid-century retro Hawaii surf/travel posters ($30 ea, 3/$90, 5/$150). Sandwich between stiff cardboard against your 22\u2033 carry-on hard shell \u2014 zero bends, zero postage!',
          tip: '<strong>Route note:</strong> No standalone Kaka\u02bbako store (stocked at House of Mana Up). Buy standard 12\u2033\u00d718\u2033 or matted 18\u2033\u00d724\u2033 frames back home.'
        },
        {
          id: 'hi-dietrich-varez',
          section: 'sec-hi-art',
          tags: ['wall-art', 'holds-value'],
          packType: 'carry',
          packBadges: [{ label: 'Flat Carry-On', tone: 'is-hold' }, { label: 'Kama\u02bb\u0101ina Icon', tone: '' }],
          title: 'Dietrich Varez Block-Print Gicl\u00e9e (Volcano Legend)',
          where: 'Day 9 \u00b7 Volcano Art Center Gallery (HVNP, Daily 9\u20135)',
          image: 'explore/media/shopping/hi-volcano-art.jpg',
          alt: 'Lush green rainforest inside Hawaii Volcanoes National Park near Volcano Art Center',
          badge: 'Every Local Home Owns One',
          badgeTone: 'is-hold',
          jpPrice: 45,
          usPrice: 65,
          desc: 'Unframed gicl\u00e9es ($14\u2013$80+; vintage signed block prints $40\u2013$250+) celebrating Pele, Hawaiian mythology &amp; native flora by the late Volcano master (1939\u20132018).',
          tip: '<strong>2027 status:</strong> K\u012blauea Visitor Center renovation wrapped Dec 2026; VAC Gallery inside the historic 1877 Volcano House is open daily.'
        },
        {
          id: 'hi-sig-zane',
          section: 'sec-hi-art',
          tags: ['wall-art', 'holds-value'],
          packType: 'carry',
          packBadges: [{ label: 'Mon\u2013Fri 10\u20134 ONLY', tone: 'is-warn' }, { label: 'Zero-Bulk Textile', tone: 'is-hold' }],
          title: 'Sig Zane Botanical Pareu (or Aloha Shirt)',
          where: 'Hilo Flagship \u00b7 122 Kamehameha Ave (CLOSED Sat\u2013Sun!)',
          image: 'explore/media/shopping/hi-sig-zane-pareu.jpg',
          alt: 'Historic downtown Hilo storefront street in Hawaii',
          badge: 'Local Royalty \u00b7 Insider Hack',
          badgeTone: 'is-hold',
          jpPrice: 60,
          usPrice: 85,
          desc: 'Signed paper prints sell out fast \u2014 the local hack is a <strong>$55\u2013$65 cotton Ka\u02bbapuni pareu</strong> stretched over a frame as museum-grade wall art! Shirts &amp; dresses run $100\u2013$150+.',
          tip: '<strong>Weekend trap:</strong> Hilo flagship is strictly <strong>Mon\u2013Fri 10 AM\u20134 PM ONLY</strong>. Schedule Hilo town on a weekday or hit locked doors!'
        },
        {
          id: 'hi-baileys-aloha',
          section: 'sec-hi-art',
          tags: ['everyday', 'holds-value'],
          packType: 'carry',
          packBadges: [{ label: '4 Min from Ono Seafood', tone: '' }, { label: 'Made in Hawaii Vintage', tone: 'is-hold' }],
          title: 'Bailey\u2019s Vintage Made-in-Hawaii Aloha Shirt',
          where: '517 Kapahulu Ave (Daily 10\u20136) \u00b7 O\u02bbahu Day 1',
          image: 'explore/media/shopping/hi-aloha-shirts.jpg',
          alt: 'Racks of colorful vintage Hawaiian aloha shirts at Bailey Antiques',
          badge: '15,000+ Vintage Shirts',
          badgeTone: 'is-hold',
          jpPrice: 55,
          usPrice: 125,
          desc: 'Score pre-offshore Made-in-Hawaii Reyn Spooner, Kahala &amp; Tori Richard ($20\u2013$85 daily wear; $150\u2013$600+ 40s\u201360s silk) instead of paying $125+ for new overseas-sewn retail.',
          tip: '<strong>Budget 45\u201360 min</strong> to dig tightly packed racks. Mail multiples home cheap inside a USPS Medium Flat-Rate Box if carry-on space gets snug!'
        },
        {
          id: 'hi-salvage-public',
          section: 'sec-hi-art',
          tags: ['everyday'],
          packType: 'carry',
          packBadges: [{ label: 'Carry-On Safe', tone: '' }, { label: 'Modern 20s Fit', tone: 'is-hold' }],
          title: 'Salvage Public Tee (or Roberta Oaks Local Shirt)',
          where: 'South Shore Market (Ward Village) \u00b7 Chinatown (RO)',
          image: 'explore/media/shopping/hi-kakaako-street.jpg',
          alt: 'Colorful contemporary street murals in Kakaako Honolulu',
          badge: 'Zero Tacky Graphics',
          badgeTone: '',
          jpPrice: 60,
          usPrice: 78,
          desc: 'Clean Kaimuk\u012b-designed surf-modern tees ($50\u2013$70) &amp; caps ($46\u2013$54) right beside Jules + Gem &amp; N\u0101 Mea Hawai\u02bbi. Upgrade option: Honolulu-sewn <strong>Roberta Oaks</strong> ($90\u2013$140, closed Sun).',
          tip: '<strong>Bonus:</strong> Hit Nordstrom Rack (Ward Village) next door for $50\u2013$60 Reyn/Kahala instead of full-price Waik\u012bk\u012b malls.'
        },
        {
          id: 'hi-koa-bowl',
          section: 'sec-hi-art',
          tags: ['holds-value', 'wall-art'],
          packType: 'usps',
          packBadges: [{ label: 'USPS Box Friendly', tone: 'is-warn' }, { label: 'Demand Provenance', tone: 'is-hold' }],
          title: 'Genuine Big Island Curly Koa Bowl / Craft',
          where: 'Volcano Art Center \u00b7 Holualoa Galleries \u00b7 Kawaihae Harbor',
          image: 'explore/media/shopping/hi-koa-bowl.jpg',
          alt: 'Hand-turned solid hardwood craft bowl showing natural grain',
          badge: 'Endemic Acacia Koa',
          badgeTone: 'is-hold',
          jpPrice: 130,
          usPrice: 280,
          desc: 'Salvaged fallen-tree <em>Acacia koa</em> small turned bowls, salt cellars &amp; boxes ($45\u2013$150 small; $250\u2013$900+ medium) straight from Big Island turners \u2014 skipping resort markups.',
          tip: '<strong>4-point anti-scam rule:</strong> Anything under <strong>$75\u2013$100 is fake</strong> (monkeypod/imported acacia)! Check 3D shimmering chatoyancy, tight grain &amp; signed artist provenance.'
        },
        {
          id: 'hi-sunrise-shell',
          section: 'sec-hi-art',
          tags: ['holds-value'],
          packType: 'carry',
          packBadges: [{ label: 'Personal Item Only', tone: '' }, { label: '<$40 = FAKE', tone: 'is-warn' }],
          title: 'Authentic Hawaiian Sunrise Shell (14k Gold-Fill)',
          where: 'Hale\u02bbiwa Artisans &amp; Markets \u00b7 Mon Waik\u012bk\u012b Maker\u2019s Mkt',
          image: 'explore/media/shopping/hi-sunrise-shell.jpg',
          alt: 'Vibrant natural orange-pink scallop seashell',
          badge: '$100\u2013$250 Sweet Spot',
          badgeTone: 'is-hold',
          jpPrice: 165,
          usPrice: 260,
          desc: 'Endemic deep-water <em>Langford\u2019s Pecten</em> scallop set in ocean-safe 14k gold-fill or sterling silver (Flotsam &amp; Co. pops up Mon 4\u20138 PM at 226 Lewers St).',
          tip: '<strong>Anti-dye check:</strong> Real shells show multi-tone pink/orange/yellow gradients &amp; subtle wear. 50 identical neon-red shells in a basket = acid-washed fakes!'
        },
        {
          id: 'hi-pearl-rhhj',
          section: 'sec-hi-art',
          tags: ['holds-value'],
          packType: 'carry',
          packBadges: [{ label: 'RHHJ Mon\u2013Fri 10\u20134:30', tone: 'is-warn' }, { label: 'Personal Item Only', tone: '' }],
          title: 'Tahitian Pearl or RHHJ Ready-to-Wear Heirloom',
          where: 'Black Pearl Source (Hale\u02bbiwa) \u00b7 Keshi Co. (SALT) \u00b7 RHHJ Downtown',
          image: 'explore/media/shopping/hi-tahitian-pearl.jpg',
          alt: 'Natural dark Tahitian pearls shimmering with peacock green overtones',
          badge: 'Crushes Na Hoku Markup',
          badgeTone: 'is-hold',
          jpPrice: 195,
          usPrice: 340,
          desc: 'Baroque 8\u20139mm Tahitian pearl ($100\u2013$300) OR walk-out <strong>Royal Hawaiian Heritage Jewelry</strong> sterling ($39\u2013$200) / 14K rings ($250\u2013$900+).',
          tip: '<strong>Custom warning:</strong> RHHJ custom solid-gold bangles take <strong>4\u20136 weeks &amp; $4,500+</strong>! Stick to ready-to-wear Mon\u2013Fri Downtown (or Pearlridge mall hours).'
        },

        // Section 2: Coffee, Chocolate, Spirits & Pantry
        {
          id: 'hi-kona-coffee',
          section: 'sec-hi-food',
          tags: ['food-usps', 'everyday'],
          packType: 'carry',
          packBadges: [{ label: 'USDA + TSA Pass', tone: 'is-hold' }, { label: 'Buy Whole Bean', tone: '' }],
          title: '100% Kona Single-Estate Whole Bean (16 oz)',
          where: 'Greenwell Farms (Free Tour!) \u00b7 Kona Coffee &amp; Tea',
          image: 'explore/media/shopping/hi-kona-coffee.jpg',
          alt: 'Fresh Kona coffee cherries and hillside farm on Hawaii Big Island',
          badge: 'Zero Blend Filler',
          badgeTone: 'is-hold',
          jpPrice: 50,
          usPrice: 68,
          desc: 'Days-old roasted 100% Kona ($28 / 8 oz, ~$50\u2013$52 / 16 oz) vs. paying $15\u2013$22+ live-rate mainland shipping. Greenwell runs free guided tours daily 8:30\u20132!',
          tip: '<strong>TSA powder hack:</strong> Buy <strong>whole bean</strong> (or &lt;12 oz ground) \u2014 dense ground coffee &ge;12 oz triggers manual TSA bag checks.'
        },
        {
          id: 'hi-kau-coffee',
          section: 'sec-hi-food',
          tags: ['food-usps', 'everyday'],
          packType: 'carry',
          packBadges: [{ label: 'USDA + TSA Pass', tone: 'is-hold' }, { label: '30\u201340% Less Than Kona', tone: '' }],
          title: '100% Ka\u02bb\u016b Micro-Lot Coffee (Rusty\u2019s Hawaiian)',
          where: 'Foodland Farms Mauna Lani &amp; Waimea (No Farm Shop!)',
          image: 'explore/media/shopping/hi-kau-coffee.jpg',
          alt: 'Freshly roasted specialty Hawaiian coffee beans',
          badge: '#1 Insider Coffee Pick',
          badgeTone: 'is-hold',
          jpPrice: 20,
          usPrice: 36,
          desc: 'Neighboring Ka\u02bb\u016b district rivals Kona quality at ~30\u201340% lower cost ($16\u2013$22.50 / 8 oz; $35\u2013$45 / 16 oz). Grab Honey or Natural process lots when spotted.',
          tip: '<strong>Even after July 1, 2027</strong> when blends hit 51%, always skip blends and look strictly for \u201c100% Ka\u02bb\u016b\u201d or \u201c100% Kona\u201d.'
        },
        {
          id: 'hi-craft-choc',
          section: 'sec-hi-food',
          tags: ['food-usps', 'everyday'],
          packType: 'carry',
          packBadges: [{ label: 'USDA + TSA Pass', tone: 'is-hold' }, { label: 'Keep Out of Hot Trunk', tone: 'is-warn' }],
          title: 'Lonohana & M\u0101noa Estate Bean-to-Bar (2 Bars)',
          where: 'SALT Kaka\u02bbako (Lonohana) \u00b7 Kailua Factory (M\u0101noa)',
          image: 'explore/media/shopping/hi-craft-chocolate.jpg',
          alt: 'Colorful Hawaiian cacao pods harvested for tree-to-bar chocolate',
          badge: 'Tree-to-Bar Hawaii',
          badgeTone: '',
          jpPrice: 28,
          usPrice: 44,
          desc: 'Single-origin North Shore cacao at Lonohana ($12\u2013$16/bar) &amp; Hawaii\u2019s icon M\u0101noa ($10\u2013$15, Pa\u02bbakai Sea Salt / Kona Coffee) without mainland cold-pack shipping.',
          tip: '<strong>Tasting bonus:</strong> M\u0101noa Kailua runs daily tastings 10\u20135 (Wine Bar Wed\u2013Sat 5\u20139 PM); also stocked at House of Mana Up Waik\u012bk\u012b.'
        },
        {
          id: 'hi-bi-candies',
          section: 'sec-hi-food',
          tags: ['food-usps'],
          packType: 'carry',
          packBadges: [{ label: 'USDA + TSA Pass', tone: 'is-hold' }, { label: 'Free Samples in Hilo', tone: '' }],
          title: 'Big Island Candies Shortbread & Kona Brownies',
          where: 'Day 10 \u00b7 Hilo Flagship Factory (Daily 8:30\u20135)',
          image: 'explore/media/shopping/hi-shortbread-cookies.jpg',
          alt: 'Artisan chocolate-dipped shortbread cookies',
          badge: '#1 Edible Hawaii Gift',
          badgeTone: 'is-hold',
          jpPrice: 25,
          usPrice: 45,
          desc: 'Richer real-butter chocolate-dipped shortbread ($15\u2013$30) + legendary <strong>Dark Chocolate Kona Coffee Brownies ($16\u2013$19)</strong>. Destroys Honolulu Cookie Co.!',
          tip: '<strong>Hilo viewing:</strong> Factory glass line runs Mon\u2013Fri 9 AM\u20133 PM. Skip tourist-mall Honolulu Cookie tins unless grabbing one $12 mini bag for coworkers.'
        },
        {
          id: 'hi-mac-nuts',
          section: 'sec-hi-food',
          tags: ['food-usps', 'everyday'],
          packType: 'carry',
          packBadges: [{ label: '100% Big Island Grown', tone: 'is-hold' }, { label: 'USDA + TSA Pass', tone: '' }],
          title: 'H\u0101m\u0101kua 100% Big Island Macadamia Nuts (20 oz)',
          where: 'Kawaihae Visitor Center (Kona \u2194 Waimea Route)',
          image: 'explore/media/shopping/hi-macadamia-nuts.jpg',
          alt: 'Roasted whole Hawaiian macadamia nuts',
          badge: 'Beats Mauna Loa',
          badgeTone: 'is-hold',
          jpPrice: 19,
          usPrice: 32,
          desc: 'Traceable 100% Big Island orchard nuts ($5\u2013$6.50 tins, $18.99 / 20 oz bag). Grab Kona Coffee Glazed, Island Onion, or Lightly Salted.',
          tip: '<strong>Skip Mauna Loa:</strong> Many Mauna Loa lines now use <em>imported Australian/South African</em> nuts and sit at mainland Costco year-round!'
        },
        {
          id: 'hi-raw-honey',
          section: 'sec-hi-food',
          tags: ['food-usps'],
          packType: 'usps',
          packBadges: [{ label: 'USPS Box ONLY', tone: 'is-warn' }, { label: '>3.4 oz TSA Banned!', tone: 'is-danger' }],
          title: 'Big Island Bees Raw \u02bb\u014chi\u02bba Lehua Honey (9 oz)',
          where: 'Captain Cook Museum (M\u2013F) \u00b7 Foodland / Island Naturals',
          image: 'explore/media/shopping/hi-raw-honey.jpg',
          alt: 'Glass jar of golden raw Hawaiian blossom honey',
          badge: 'USPS Box Mandatory',
          badgeTone: 'is-warn',
          needsUsps: true,
          jpPrice: 21,
          usPrice: 36,
          desc: 'Rare creamy-white endemic \u02bb\u014chi\u02bba lehua blossom honey ($18\u2013$23 glass jar) that tastes unlike any mainland varietal.',
          tip: '<strong>Carry-on trap:</strong> TSA classifies even thick creamed honey as a liquid/gel (&gt;3.4 oz trashed!). Double-bag in Ziplocs inside your USPS Medium Flat-Rate Box.'
        },
        {
          id: 'hi-hispice-lilikoi',
          section: 'sec-hi-food',
          tags: ['food-usps'],
          packType: 'usps',
          packBadges: [{ label: 'USPS Box ONLY', tone: 'is-warn' }, { label: '>3.4 oz TSA Banned!', tone: 'is-danger' }],
          title: 'HiSpice Hot Sauce + Liko Lehua Liliko\u02bbi Butter',
          where: 'House of Mana Up \u00b7 KTA Super Stores \u00b7 Foodland Farms',
          image: 'explore/media/shopping/hi-hotsauce-jam.jpg',
          alt: 'Fresh tropical passion fruit lilikoi for island curd and craft hot sauce',
          badge: 'USPS Box Mandatory',
          badgeTone: 'is-warn',
          needsUsps: true,
          jpPrice: 28,
          usPrice: 48,
          desc: 'HiSpice 5 oz craft tropical heat ($12\u2013$20, Liliko\u02bbi / Smoked Habanero) + Liko Lehua 10 oz passionfruit curd (\u201cliquid gold\u201d, ~$11.95).',
          tip: '<strong>Packing rule:</strong> Both exceed 3.4 oz and count as spreadable liquids \u2014 pack cushioned in dirty laundry inside your $22 online USPS Medium box.'
        },
        {
          id: 'hi-craft-rum',
          section: 'sec-hi-food',
          tags: ['food-usps', 'holds-value'],
          packType: 'direct-ship',
          packBadges: [{ label: 'ILLEGAL in USPS!', tone: 'is-danger' }, { label: 'Direct Ship / 1 Checked Bag', tone: 'is-plum' }],
          title: 'K\u014d Hana / Kuleana Craft Hawaiian Rum (750ml)',
          where: 'House of Mana Up (Tasting!) \u00b7 Waikoloa Rum Shack',
          image: 'explore/media/shopping/hi-craft-rum.jpg',
          alt: 'Craft spirits bottles lined along a backlit tasting bar',
          badge: 'Never Mail via USPS',
          badgeTone: 'is-warn',
          isDirectShip: true,
          jpPrice: 60,
          usPrice: 85,
          desc: 'O\u02bbahu single-varietal cane agricole <strong>K\u014d Hana</strong> (Kea $45, Kokoleka cacao-honey $55\u2013$65, Koho $85+) OR Big Island <strong>Kuleana</strong> ($40\u2013$85).',
          tip: '<strong>Carry-on hack:</strong> Taste Kuleana at Waikoloa\u2019s Rum Shack (HH 3\u20135 PM), then order <strong>3+ bottles direct with FREE shipping</strong> to eligible states! Skip K\u014dloa (at Total Wine).'
        },

        // Section 3: Vinyl, Cult Carry, Fragrance & USPS
        {
          id: 'hi-salt-chips',
          section: 'sec-hi-cult',
          tags: ['food-usps', 'everyday'],
          packType: 'carry',
          packBadges: [{ label: 'Carry-On Safe (<12 oz)', tone: 'is-hold' }, { label: 'Local Grocer Find', tone: '' }],
          title: 'Kona / Moloka\u02bbi Sea Salt + Atebara Hilo Chips',
          where: 'Kona Salt Farm (5m from KOA!) \u00b7 KTA \u00b7 Foodland Farms',
          image: 'explore/media/shopping/hi-sea-salt.jpg',
          alt: 'Natural Hawaiian red alaea sea salt crystals',
          badge: 'Unbreakable Tins',
          badgeTone: '',
          jpPrice: 22,
          usPrice: 38,
          desc: 'Deep-ocean 2,200-ft Kona Sea Salt or Moloka\u02bbi Alaea/Kiawe Smoked ($8\u2013$10 tin) + real Hilo <strong>Atebara furikake chips</strong> ($4\u2013$6) \u2014 skips fake mainland \u201cMaui Style\u201d chips!',
          tip: '<strong>TSA note:</strong> Keep salt tins under 12 oz to sail smoothly through carry-on screening with zero powder inspection.'
        },
        {
          id: 'hi-aloha-collection',
          section: 'sec-hi-cult',
          tags: ['everyday'],
          packType: 'carry',
          packBadges: [{ label: 'HI-Excl. Prints Only', tone: 'is-hold' }, { label: 'Packs Flat', tone: '' }],
          title: 'Aloha Collection HI-Exclusive Splash-Proof Pouch',
          where: 'Waik\u012bk\u012b Flagship (Next to Moana Surfrider) \u00b7 Kailua',
          image: 'explore/media/shopping/hi-kailua-beach.jpg',
          alt: 'Clear turquoise beach water on Oahu windward coast',
          badge: '#1 Everyday Carry-On Buy',
          badgeTone: 'is-hold',
          jpPrice: 38,
          usPrice: 52,
          desc: 'Featherlight coated Tyvek pouches ($24\u2013$44; totes $54\u2013$68) that immediately hold wet swimsuits on snorkel days and pack totally flat flying home.',
          tip: '<strong>Strict rule:</strong> ONLY buy <strong>Hawaii brick-and-mortar exclusive prints</strong> (e.g., <em>Pua Waik\u012bk\u012b</em>, Beachboy collabs). Skip standard online prints!'
        },
        {
          id: 'hi-malie-diffuser',
          section: 'sec-hi-cult',
          tags: ['wall-art', 'everyday'],
          packType: 'carry',
          packBadges: [{ label: '100% Alcohol-Free', tone: 'is-hold' }, { label: '2 oz TSA Legal!', tone: '' }],
          title: 'M\u0101lie Organics 2 oz Mini Reed Diffuser',
          where: 'Int\u2019l Market Place (Waik\u012bk\u012b) \u00b7 Ala Moana Center',
          image: 'explore/media/shopping/hi-diffuser-fragrance.jpg',
          alt: 'Fresh Hawaiian plumeria blossoms evoking pure island botanical fragrance',
          badge: 'Carry-On Superpower',
          badgeTone: 'is-hold',
          jpPrice: 36,
          usPrice: 49,
          desc: '<em>Pikake, K\u014dke\u02bbe, Plumeria, Mango Nectar.</em> Pure <strong>alcohol-free perfume oil</strong> (59 mL, leak-proof screw cap) sails right through TSA carry-on AND USPS!',
          tip: '<strong>Skip standard 8 oz bottles ($81)</strong> if strict carry-on \u2014 the 2 oz Mini ($36\u2013$40) lasts months with zero shipping drama.'
        },
        {
          id: 'hi-jules-gem',
          section: 'sec-hi-cult',
          tags: ['wall-art', 'everyday'],
          packType: 'carry',
          packBadges: [{ label: 'Candle/15mL Oil OK', tone: 'is-hold' }, { label: 'SKIP 4 oz Diffuser!', tone: 'is-danger' }],
          title: 'Jules + Gem 7 oz Soy Candle (or 15 mL Oil)',
          where: 'South Shore Market \u00b7 Ward Village (Next to Salvage Public)',
          image: 'explore/media/shopping/hi-soy-candle.jpg',
          alt: 'Hand-poured scented soy wax candle in minimalist glass jar',
          badge: 'Split Verdict \u00b7 Read Trap!',
          badgeTone: 'is-warn',
          jpPrice: 48,
          usPrice: 62,
          desc: 'Cult O\u02bbahu scents (<em>Guava Nectar, Puakenikeni, Lychee</em>): 7 oz soy candle ($48), travel tins ($18\u2013$26), or 15 mL refill oil ($35, TSA-legal!).',
          tip: '<strong>HARD CUT their 4 oz Reed Diffuser ($54) &amp; Room Spray ($42):</strong> 70% ethyl alcohol = flammable liquid <strong>banned in BOTH TSA carry-on &amp; USPS Air!</strong>'
        },
        {
          id: 'hi-kokua-sun',
          section: 'sec-hi-cult',
          tags: ['everyday'],
          packType: 'carry',
          packBadges: [{ label: 'Ord. 2022-081 Legal', tone: 'is-hold' }, { label: '3 oz TSA Carry-On', tone: '' }],
          title: 'K\u014dkua Sun Care Mineral Zinc SPF 50 (3 oz)',
          where: 'Honolulu &amp; Kona Surf / Health Shops',
          image: 'explore/media/shopping/hi-mineral-sunscreen.jpg',
          alt: 'Healthy Hawaiian coral reef ecosystem protected by mineral zinc sunscreen',
          badge: 'Big Island Law Compliant',
          badgeTone: 'is-hold',
          jpPrice: 35,
          usPrice: 42,
          desc: '25% non-nano zinc oxide with kukui, macadamia &amp; Kona coffee extract (3-pk ~$70). Required mineral-only chemistry under Big Island Ord. 2022-081.',
          tip: '<strong>Buy Day 1:</strong> At exactly 3.0 fl oz it passes TSA 3-1-1 \u2014 use all trip and fly home with what\u2019s left (don\u2019t wear DonKi chemical UV filters in reefs!).'
        },
        {
          id: 'hi-donki-beauty',
          section: 'sec-hi-cult',
          tags: ['everyday', 'food-usps'],
          packType: 'usps',
          packBadges: [{ label: 'Open 24 Hours', tone: '' }, { label: 'USPS If >3.4 oz', tone: 'is-warn' }],
          title: 'Don Quijote Kaheka J/K-Beauty Haul',
          where: '801 Kaheka St \u00b7 Honolulu (Open 24/7)',
          image: 'explore/media/shopping/hi-donki-beauty.jpg',
          alt: 'Curated Asian skincare and beauty shopping aisles in Honolulu',
          badge: 'Best Honolulu Price',
          badgeTone: 'is-hold',
          needsUsps: true,
          jpPrice: 55,
          usPrice: 98,
          desc: 'Direct-import Hada Labo, Fino hair masks, Biore/Anessa UV (for mainland!), COSRX, Numbuzin, Anua, Biodance &amp; TIRTIR ($5\u2013$35) without online wait.',
          tip: '<strong>Packing rule:</strong> Keep &le;3.4 oz items in carry-on liquids bag; mail larger lotions/Fino tubs inside your USPS Medium box (double-Ziploc!). Skip NARA retail bottles.'
        },
        {
          id: 'hi-rare-vinyl',
          section: 'sec-hi-cult',
          tags: ['holds-value', 'wall-art'],
          packType: 'carry',
          packBadges: [{ label: 'Carry Flat Only!', tone: 'is-warn' }, { label: 'Won\u2019t Fit USPS Med Box', tone: '' }],
          title: 'Aloha Got Soul / Hungry Ear Hawaiian Rare-Groove LP',
          where: '2017 S. King St (M\u014d\u02bbili\u02bbili) \u00b7 SALT 2F (Daily 10\u20136)',
          image: 'explore/media/shopping/hi-vinyl-records.jpg',
          alt: 'Warm vintage record shop lined with crates of vinyl LPs',
          badge: 'Zero Mainland Substitute',
          badgeTone: 'is-hold',
          jpPrice: 35,
          usPrice: 55,
          desc: '70s\u201380s Hawaiian soul, AOR, funk &amp; slack-key reissues ($25\u2013$45) or vintage originals ($50\u2013$150+). Check live Google Maps for AGS hours (often closed Tue/Wed).',
          tip: '<strong>12.5\u2033 LP won\u2019t fit a Medium Flat-Rate box!</strong> Carry flat in a rigid tote OR have AGS mail Fridays via Priority LP mailer (they refuse Media Mail).'
        },
        {
          id: 'hi-usps-box',
          section: 'sec-hi-cult',
          tags: ['food-usps'],
          packType: 'usps',
          packBadges: [{ label: 'Oct\u2013Nov Peak Rate', tone: 'is-warn' }, { label: 'Up to 70 lbs!', tone: 'is-hold' }],
          title: 'USPS Medium Flat-Rate Box (Online Label Hack)',
          where: 'Ala Moana PO (Mon\u2013Sat) \u00b7 Hilo / Kona Post Office',
          image: 'explore/media/shopping/hi-usps-box.jpg',
          alt: 'United States Postal Service post office mail-home service',
          badge: 'Beats $70\u2013$120 Bag Fees',
          badgeTone: 'is-hold',
          isUspsBox: true,
          jpPrice: 22,
          usPrice: 75,
          desc: '<strong>2026\u201327 Oct\u2013Nov Peak:</strong> $22.02 online (Click-N-Ship / Pirate Ship) vs. $25.80 counter retail. Large box is $32.75 / $36.10. Same price HI\u2194mainland!',
          tip: '<strong>Allowed:</strong> Honey, liliko\u02bbi butter, hot sauce, Fino tubs, shirts, koa bowl. <strong>BANNED:</strong> All alcohol, 70%-ethanol diffusers, aerosols, fresh fruit &amp; plants.'
        }
      ],
      presets: {
        'carryon-450': {
          cap: 450,
          label: '$450 Pure Carry-On (No Box)',
          ids: ['hi-nick-kuchar', 'hi-dietrich-varez', 'hi-sig-zane', 'hi-baileys-aloha', 'hi-kona-coffee', 'hi-kau-coffee', 'hi-craft-choc', 'hi-salt-chips', 'hi-aloha-collection', 'hi-malie-diffuser', 'hi-kokua-sun']
        },
        'usps-800': {
          cap: 800,
          label: '$800 Balanced + USPS Box',
          ids: ['hi-nick-kuchar', 'hi-dietrich-varez', 'hi-baileys-aloha', 'hi-salvage-public', 'hi-koa-bowl', 'hi-kona-coffee', 'hi-kau-coffee', 'hi-craft-choc', 'hi-bi-candies', 'hi-mac-nuts', 'hi-raw-honey', 'hi-hispice-lilikoi', 'hi-malie-diffuser', 'hi-jules-gem', 'hi-donki-beauty', 'hi-rare-vinyl', 'hi-usps-box']
        },
        'heirloom-1250': {
          cap: 1250,
          label: '$1.25k Heirloom + Direct Ship',
          ids: ['hi-nick-kuchar', 'hi-dietrich-varez', 'hi-sig-zane', 'hi-baileys-aloha', 'hi-koa-bowl', 'hi-sunrise-shell', 'hi-pearl-rhhj', 'hi-kona-coffee', 'hi-craft-choc', 'hi-bi-candies', 'hi-raw-honey', 'hi-hispice-lilikoi', 'hi-craft-rum', 'hi-malie-diffuser', 'hi-kokua-sun', 'hi-usps-box']
        },
        'clear': { cap: null, label: 'Clear', ids: [] }
      },
      bonusTitle: 'Bonus Indie Stops & $0 Craft Experiences',
      bonusDesc: 'Extra verified stops right beside your locked O\u02bbahu &amp; Big Island routes \u2014 including free solid-koa ukulele factory tours.',
      bonusItems: [
        { title: 'Free "Big Three" Koa Ukulele Factory Tours', badge: '$0 Free Tour', free: true, meta: 'Kamaka (M\u2013Th) \u00b7 KoAloha (M\u2013F) \u00b7 Kanile\u02bba K\u0101ne\u02bbohe (M\u2013F)', desc: 'Book online ahead! Skip $30\u2013$90 tourist plywood junk (and skip $1,050\u2013$2,400+ solid koa buys unless you seriously play) \u2014 enjoy world-class craftsmanship free.' },
        { title: 'N\u0101 Mea Hawai\u02bbi & Lauren Roth (Kailua)', badge: 'Indie Art', free: false, meta: 'Ward Village (Daily 11\u20136/7) \u00b7 131 Hekili St Kailua', desc: 'Native Hawaiian cultural hub for prints &amp; books right next to Salvage Public. Lauren Roth tropical watercolors ($40\u2013$45+) sit 3 min from Nick Kuchar!' },
        { title: 'Vintage Matson Menu Prints & Olive & Oliver', badge: 'Conditional', free: false, meta: 'Hound & Quail (Chinatown) \u00b7 Surfjack Hotel (Waik\u012bk\u012b)', desc: 'Hunt authentic 1930s\u201360s Matson menus ($15\u2013$40 common; skip $80+ inkjet reprints!). Olive &amp; Oliver espresso + in-house pins/caps (skip mainland brands).' },
        { title: 'Heather Brown (Queen Kapi\u02bbolani Only!)', badge: 'Location Move', free: false, meta: '150 Kapahulu Ave Lobby (Daily 10\u20134)', desc: 'Quick Waik\u012bk\u012b/Kapahulu edge pop-in ($30\u2013$100+ prints). <strong>ALERT:</strong> International Market Place &amp; Ala Moana Greenroom shops are PERMANENTLY CLOSED.' }
      ],
      trapsTitle: 'Skip These Hawaii Traps (100% Ruthless Cuts)',
      trapsDesc: 'Outdated shipping numbers, closed Kaka\u02bbako shops, federal USPS bans, and classic tourist markups caught in our 2026\u20132027 audit.',
      traps: [
        { title: 'The Outdated \u201c$18 USPS Flat-Rate Box\u201d Myth', pill: 'Rate Hike', desc: '2026 increases + Oct\u2013Jan Holiday Peak Surcharge push Medium Flat Rate to <strong>$25.80 retail / $22.02 online</strong> (Large $36.10 / $32.75).', alt: 'Print Click-N-Ship / Pirate Ship labels to save ~$4/box &amp; skip lines.' },
        { title: 'USPS Alcohol & 70%-Ethanol Diffuser Ban', pill: 'Federal Crime', desc: 'Mailing beer, wine, or rum via USPS violates <strong>18 U.S.C. \u00a7 1716</strong>. Class 3 flammables \u2014 including <strong>Jules + Gem 4 oz Reed Diffuser ($54)</strong> &amp; aerosol sunscreens \u2014 are banned on Priority Air.', alt: 'Use Kuleana 3+ free direct ship for rum; buy M\u0101lie alcohol-free 2 oz diffuser.' },
        { title: '\u201cKona Blend\u201d Coffee (July 1, 2027 Law!)', pill: 'Still Diluted', desc: 'Effective July 1, 2027, blends rise from 10% to <strong>51% minimum</strong> \u2014 still charging Hawaii markups for up to <strong>49% foreign filler</strong>!', alt: 'Only buy 100% Kona (Greenwell/KCT) or 100% Ka\u02bb\u016b (Rusty\u2019s).' },
        { title: 'Fake \u201cKoa\u201d Wood (Monkeypod / Acacia)', pill: 'Tourist Scam', desc: 'ABC Stores, Waik\u012bk\u012b kiosks &amp; Swap Meet sell dark-stained monkeypod or imported Philippine acacia. Any \u201ckoa\u201d bowl under <strong>$75\u2013$100 is fake</strong>.', alt: 'Buy signed salvaged Acacia koa at VAC, Holualoa or Kawaihae.' },
        { title: 'Honolulu Cookie Co., Mauna Loa & \u201cMaui Style\u201d', pill: 'Overhyped', desc: 'Honolulu Cookie is drier than Big Island Candies; Mauna Loa uses imported nuts; <strong>\u201cMaui Style\u201d chips are made by Frito-Lay on the mainland!</strong>', alt: 'Grab Big Island Candies, H\u0101m\u0101kua nuts &amp; Atebara Hilo chips.' },
        { title: 'OluKai Sandals & Tourist Ukuleles', pill: '0% Arbitrage', desc: 'OluKai enforces strict MAP ($75\u2013$150+); 4.712% GET saves ~$3.40 vs. 20\u201340% mainland REI/Nordstrom sales. $30\u2013$90 plywood ukuleles won\u2019t stay in tune.', alt: 'Only buy OluKai in an emergency; book free Big Three factory tours.' },
        { title: 'Na Hoku / Maui Divers Mall Markups', pill: '30\u201350% Markup', desc: 'Legitimate 14K gold &amp; real pearls, but steep Waik\u012bk\u012b/resort mall overhead. Also skip <strong>Pearl Factory</strong> oyster kiosks (low-grade pearls + costly settings).', alt: 'Hit RHHJ ready-to-wear, Black Pearl Source, Keshi Co. &amp; Hale\u02bbiwa makers.' },
        { title: 'Kal\u0101kaua Ave \u201cLuxury Discount\u201d Myth', pill: 'Mostly Gone', desc: 'Chanel &amp; Herm\u00e8s match mainland US MSRP; LV largely harmonized. O\u02bbahu 4.712% GET beats CA/NY sales tax modestly \u2014 nowhere near Europe VAT or Japan.', alt: 'Always verify US online MSRP before impulse-buying luxury on Kal\u0101kaua.' },
        { title: 'Closed & Moved Shop Traps (2025\u20132026)', pill: 'Verify Hours', desc: '<strong>Paiko (SALT)</strong> is PERMANENTLY CLOSED (now burgers!). <strong>MORI</strong> moved to Capitol Modern (Wed\u2013Sat 10\u20133). <strong>Heather Brown IMP &amp; Ala Moana</strong> CLOSED. <strong>Sig Zane &amp; RHHJ</strong> CLOSED Sat\u2013Sun.', alt: 'Double-check weekday hours before driving across islands.' },
        { title: 'TSA >3.4 oz Pantry & NARA Retail Bottles', pill: 'Confiscated', desc: 'Honey, liliko\u02bbi butter, hot sauce, Fino tubs &amp; K-beauty lotions &gt;3.4 oz get trashed at HNL/KOA security. Skip retail bottles at NARA Ala Moana (go for facials only).', alt: 'Pack non-flammable jars in USPS box; shop K/J-beauty at 24-hr DonKi Kaheka.' }
      ],
      routeTitle: 'Route-Aligned O\u02bbahu & Big Island Shopping Flow',
      routeDesc: 'Zero wasted highway loops \u2014 every key store paired with its exact day and weekday closure catch.',
      routeHeaders: ['Island & Area', 'Exact Verified Stops', 'Hours & Packing Rule'],
      routeRows: [
        { col1: '<strong>O\u02bbahu \u00b7 Waik\u012bk\u012b / Kapahulu</strong>', col2: '<strong>Bailey\u2019s Aloha Shirts</strong> (4 min from Ono Seafood!) &middot; Aloha Collection (Kal\u0101kaua) &middot; House of Mana Up (RHC K\u014d Hana/M\u0101noa tastings) &middot; M\u0101lie Organics (IMP)', col3: 'Mon 4\u20138 PM bonus: Waik\u012bk\u012b Maker\u2019s Market (226 Lewers St) for Flotsam &amp; Co. sunrise shells.' },
        { col1: '<strong>O\u02bbahu \u00b7 Kaka\u02bbako / Downtown</strong>', col2: 'SALT: <strong>Hungry Ear Records</strong> + <strong>Lonohana</strong> + Keshi Co. &middot; Ward South Shore Mkt: <strong>Salvage Public + Jules + Gem + N\u0101 Mea Hawai\u02bbi</strong> &middot; <strong>RHHJ &amp; Roberta Oaks</strong>', col3: '<span class="status-pill is-warn">RHHJ Mon\u2013Fri 10\u20134:30 ONLY!</span> DonKi Kaheka (open 24h) &amp; Ala Moana PO (Mon\u2013Sat).' },
        { col1: '<strong>O\u02bbahu \u00b7 Windward &amp; North Shore</strong>', col2: 'Kailua: <strong>Nick Kuchar</strong> + <strong>M\u0101noa Chocolate</strong> + Lauren Roth &middot; Hale\u02bbiwa: <strong>Black Pearl Source</strong> + Sunrise Shell makers', col3: '12\u2033\u00d718\u2033 prints pack flat in carry-on hard shell. Optional FREE Kanile\u02bba tour (K\u0101ne\u02bbohe M\u2013F).' },
        { col1: '<strong>Big Island \u00b7 Kona / Coffee Belt</strong>', col2: '<strong>Greenwell Farms</strong> (free tour!) &middot; <strong>Kona Coffee &amp; Tea</strong> &middot; <strong>Holualoa Village</strong> (koa turners) &middot; Captain Cook Honey &middot; <strong>Kona Salt Farm</strong>', col3: 'Whole-bean coffee &amp; sea salt (&lt;12 oz) fly carry-on; raw honey goes in USPS box!' },
        { col1: '<strong>Big Island \u00b7 Waimea / Kawaihae</strong>', col2: '<strong>H\u0101m\u0101kua Mac Nut</strong> &middot; <strong>Harbor Gallery</strong> (koa) &middot; <strong>Isaacs Art Center</strong> (M\u2013F/Sat AM) &middot; Foodland Farms (<em>Rusty\u2019s Ka\u02bb\u016b!</em>) &middot; Waikoloa Rum Shack', col3: 'Order 3+ Kuleana bottles direct for free shipping instead of risking luggage!' },
        { col1: '<strong>Big Island \u00b7 Volcano &amp; Hilo</strong>', col2: '<strong>Volcano Art Center</strong> (Dietrich Varez + koa!) &middot; <strong>Sig Zane Hilo</strong> &middot; <strong>Big Island Candies</strong> &middot; KTA (Atebara + Liko Lehua)', col3: '<span class="status-pill is-fail">Sig Zane CLOSED Sat\u2013Sun!</span> Drop USPS Medium Flat-Rate Box at Hilo PO before departing.' }
      ],
      rulesTitle: 'Strict USDA Hawaii Ag X-Ray (HNL/KOA) + TSA + USPS Matrix',
      rulesDesc: 'Every bag leaving Hawaii passes mandatory USDA APHIS X-ray BEFORE check-in or TSA. Always declare \u2014 failing to declare risks $100\u2013$1,000+ fines.',
      rulesHeaders: ['Item Category', 'USDA Ag X-Ray', 'TSA Carry-On (3-1-1)', 'Best Transport Method'],
      rulesRows: [
        { col1: '<strong>Roasted Coffee</strong> (whole bean best)', col2: '<span class="status-pill is-pass">100% PASS</span>', col3: '<span class="status-pill is-pass">PASS</span>', col4: '<strong>Carry-On</strong> (keep ground &lt;12 oz to avoid powder check)' },
        { col1: '<strong>Sealed Mac Nuts, Chocolate, Shortbread, Furikake</strong>', col2: '<span class="status-pill is-pass">100% PASS</span>', col3: '<span class="status-pill is-pass">PASS</span>', col4: '<strong>Carry-On</strong> (original commercial packaging)' },
        { col1: '<strong>Kona / Moloka\u02bbi Sea Salt</strong> (&lt;12 oz tins)', col2: '<span class="status-pill is-pass">100% PASS</span>', col3: '<span class="status-pill is-pass">PASS</span>', col4: '<strong>Carry-On</strong> (solid granular, compact tins)' },
        { col1: '<strong>Raw Honey, Liliko\u02bbi Butter, HiSpice (5 oz+)</strong>', col2: '<span class="status-pill is-pass">100% PASS</span>', col3: '<span class="status-pill is-fail">CONFISCATED</span>', col4: '<strong>USPS Medium Flat-Rate Box</strong> (~$22 online / $25.80 counter)' },
        { col1: '<strong>Craft Hawaiian Spirits (750ml)</strong>', col2: '<span class="status-pill is-pass">100% PASS</span>', col3: '<span class="status-pill is-fail">CONFISCATED</span>', col4: '<strong>Direct Ship</strong> (Kuleana 3+ free) or 1 Checked Bag (&le;5L) \u2014 <strong>NO USPS!</strong>' },
        { col1: '<strong>Jules + Gem 4 oz Diffuser / Aerosols</strong>', col2: '<span class="status-pill is-pass">N/A</span>', col3: '<span class="status-pill is-fail">CONFISCATED</span>', col4: '<strong>SKIP</strong> (70% ethyl alcohol banned in USPS Air too!)' },
        { col1: '<strong>Fresh Pineapple &amp; Whole Coconut</strong>', col2: '<span class="status-pill is-pass">PASS (Inspect)</span>', col3: '<span class="status-pill is-warn">Whole Only</span>', col4: 'Carry-on OK after USDA check; cracked coconut juice &gt;3.4 oz blocked' },
        { col1: '<strong>Fresh Papaya, Mango, Avocado, Lychee, Dragon Fruit</strong>', col2: '<span class="status-pill is-fail">CONFISCATED</span>', col3: 'N/A', col4: '<strong>Eat on the islands!</strong> (Except USDA-certified sealed boxes)' },
        { col1: '<strong>Fresh Flower Leis</strong> (Orchid / Plumeria / Tuberose)', col2: '<span class="status-pill is-warn">Inspect First</span>', col3: '<span class="status-pill is-pass">If Cleared</span>', col4: 'Wear after USDA check. <strong>BANNED:</strong> Jade Vine, Mauna Loa, citrus leaves' },
        { col1: '<strong>Live Plants, Cuttings, Soil, Raw Seeds</strong>', col2: '<span class="status-pill is-fail">CONFISCATED</span>', col3: 'N/A', col4: '<strong>SKIP</strong> unless nursery-certified with official USDA stamp' }
      ]
    },

    korea: {
      slug: 'korea',
      label: 'South Korea',
      comingSoon: true,
      eyebrow: 'Future Trip \u00b7 Late Oct / Early Nov Peak Foliage',
      title: 'South Korea Shopping Guide (Upcoming)',
      subtitle: 'Queued after the South Korea audit swarm (T-KR-01) and visual decision board (T-KR-02) are finalized.',
      planItems: [
        '<strong>Olive Young &amp; Duty-Free Skincare Arbitrage:</strong> Real Seoul pricing vs. US K-beauty importers &amp; instant vs. airport VAT refunds.',
        '<strong>Seongsu &amp; Hannam Design Houses:</strong> Korean fragrance, eyewear (Gentle Monster / Tamburins / Nonfiction), bags, and stationery.',
        '<strong>Tax, Customs &amp; Carry-On Liquid Reality:</strong> Liquid limits, tax-refund passport threshold, and tourist-trap cuts in Myeongdong.'
      ],
      itineraryUrl: 'itinerary.html?dest=korea',
      itineraryLabel: 'View South Korea Itinerary'
    },

    europe: {
      slug: 'europe',
      label: 'Europe',
      comingSoon: true,
      eyebrow: 'Future Trip \u00b7 Paris & Amsterdam (+ Optional Ghent / London)',
      title: 'Europe Shopping Guide (Upcoming)',
      subtitle: 'Queued after the Europe audit swarm (T-EU-01) and visual decision board (T-EU-02) are finalized.',
      planItems: [
        '<strong>EU \u20ac100.01+ VAT Refund Workflow:</strong> Exact Paris (CDG/Eurostar) &amp; Amsterdam (AMS/BRU) Global Blue / Planet refund math &amp; checks.',
        '<strong>French Pharmacy Cult Buys:</strong> Real Citypharma / Parapharmacie savings vs. US Sephora prices on non-FDA UV &amp; dermo-skincare.',
        '<strong>Dutch Design, Leather &amp; Wine/Spirits Packing:</strong> Safe carry-on/checked logistics with zero tourist-shop filler.'
      ],
      itineraryUrl: 'itinerary.html?dest=europe',
      itineraryLabel: 'View Europe Itinerary'
    }
  };

  var state = {
    dest: 'japan',
    filter: 'all',
    caps: { japan: 850, hawaii: 450 },
    carts: { japan: new Set(), hawaii: new Set() },
    presets: { japan: null, hawaii: null }
  };

  function getDestFromUrl() {
    try {
      var params = new URLSearchParams(window.location.search);
      var d = (params.get('dest') || '').toLowerCase().trim();
      if (VALID_DESTS.indexOf(d) !== -1) return d;
    } catch (e) {}
    return 'japan';
  }

  function updateUrlDest(slug) {
    try {
      var url = new URL(window.location.href);
      if (slug === 'japan' && !url.searchParams.has('dest')) return;
      url.searchParams.set('dest', slug);
      window.history.replaceState({}, '', url.toString());
    } catch (e) {}
  }

  function fmtUSD(n) {
    return '$' + Math.round(n).toLocaleString('en-US');
  }

  function fmtJPY(usd, fx) {
    var yen = Math.round((usd * fx) / 100) * 100;
    return '\u00a5' + yen.toLocaleString('en-US');
  }

  function getItemMap(cfg) {
    var map = {};
    (cfg.items || []).forEach(function (it) { map[it.id] = it; });
    return map;
  }

  function loadAllState() {
    ['japan', 'hawaii'].forEach(function (slug) {
      var cfg = DESTINATIONS[slug];
      var map = getItemMap(cfg);
      try {
        var savedCap = parseInt(localStorage.getItem(cfg.storageCap), 10);
        if (cfg.caps.some(function (c) { return c.value === savedCap; })) {
          state.caps[slug] = savedCap;
        }
        var raw = localStorage.getItem(cfg.storageCart);
        if (raw) {
          var parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            parsed.forEach(function (id) {
              if (map[id]) state.carts[slug].add(id);
            });
            detectActivePreset(slug);
            return;
          }
        }
      } catch (e) {}

      // Default first-visit preset per destination
      var def = cfg.presets[cfg.defaultPreset];
      if (def) {
        def.ids.forEach(function (id) {
          if (map[id]) state.carts[slug].add(id);
        });
        state.caps[slug] = def.cap;
        state.presets[slug] = cfg.defaultPreset;
      }
    });
  }

  function saveDestState(slug) {
    var cfg = DESTINATIONS[slug];
    if (!cfg || cfg.comingSoon) return;
    try {
      localStorage.setItem(cfg.storageCart, JSON.stringify(Array.from(state.carts[slug])));
      localStorage.setItem(cfg.storageCap, String(state.caps[slug]));
    } catch (e) {}
  }

  function detectActivePreset(slug) {
    var cfg = DESTINATIONS[slug];
    if (!cfg || cfg.comingSoon) return;
    var currentIds = Array.from(state.carts[slug]).sort().join(',');
    var found = null;
    Object.keys(cfg.presets).forEach(function (key) {
      if (key === 'clear') return;
      var presetIds = cfg.presets[key].ids.slice().sort().join(',');
      if (currentIds === presetIds) found = key;
    });
    state.presets[slug] = found;
  }

  function initThemeToggle() {
    var btn = document.getElementById('theme-toggle');
    if (!btn) return;
    function renderIcon() {
      var current = document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light';
      btn.innerHTML = current === 'dark' ? ICON_SUN : ICON_MOON;
      btn.setAttribute('aria-label', current === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    }
    renderIcon();
    btn.addEventListener('click', function () {
      var next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem(STORAGE_THEME, next); } catch (e) {}
      renderIcon();
    });
  }

  function renderDestination() {
    var cfg = DESTINATIONS[state.dest];
    document.title = cfg.pageTitle || (cfg.label + ' Shopping Guide | Travel Guide');
    var metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && cfg.pageDesc) metaDesc.setAttribute('content', cfg.pageDesc);

    // Switcher active state
    document.querySelectorAll('[data-dest-tab]').forEach(function (btn) {
      var isAct = btn.getAttribute('data-dest-tab') === state.dest;
      btn.classList.toggle('is-active', isAct);
      btn.setAttribute('aria-selected', isAct ? 'true' : 'false');
    });

    // Hero
    document.getElementById('hero-eyebrow').textContent = cfg.eyebrow;
    document.getElementById('hero-title').textContent = cfg.title;
    document.getElementById('hero-subtitle').textContent = cfg.subtitle;

    var metaStrip = document.getElementById('hero-meta-strip');
    var comingRoot = document.getElementById('coming-soon-root');
    var activeRoot = document.getElementById('active-dest-root');
    var dock = document.getElementById('cart-dock');

    if (cfg.comingSoon) {
      metaStrip.innerHTML = '<span class="meta-chip">Status: <strong>Queued in Roadmap</strong></span>';
      activeRoot.hidden = true;
      dock.hidden = true;
      comingRoot.hidden = false;
      comingRoot.innerHTML =
        '<div class="coming-soon-card">' +
          '<span class="section-kicker">Not Researched Yet</span>' +
          '<h2>' + cfg.label + ' Guide Unlocks After Audit &amp; Walkthrough</h2>' +
          '<p>' + cfg.subtitle + ' When unlocked, this tab will carry its own separate saved cart, local price arbitrage, tax/VAT refund math, and tourist-trap cuts:</p>' +
          '<ul class="coming-soon-list">' +
            cfg.planItems.map(function (li) { return '<li>' + li + '</li>'; }).join('') +
          '</ul>' +
          '<div class="coming-soon-actions">' +
            '<a class="btn btn-primary btn-sm" href="' + cfg.itineraryUrl + '">' + cfg.itineraryLabel + ' &rarr;</a>' +
            '<button type="button" class="btn btn-ghost btn-sm" data-jump-dest="japan">Explore Japan Guide</button>' +
            '<button type="button" class="btn btn-ghost btn-sm" data-jump-dest="hawaii">Explore Hawaii Guide</button>' +
          '</div>' +
        '</div>';
      comingRoot.querySelectorAll('[data-jump-dest]').forEach(function (b) {
        b.addEventListener('click', function () { switchDest(b.getAttribute('data-jump-dest')); });
      });
      document.getElementById('footer-meta').textContent = '2027 Watch-Free Dual Shopping Hub \u00b7 Separate carts saved locally per destination \u00b7 Zero PII';
      return;
    }

    comingRoot.hidden = true;
    activeRoot.hidden = false;
    dock.hidden = false;

    metaStrip.innerHTML = cfg.metaChips.map(function (c) {
      return '<span class="meta-chip' + (c.alert ? ' is-alert' : '') + '">' + c.text + '</span>';
    }).join('');

    document.getElementById('m-cost-label').textContent = cfg.costLabel;
    document.getElementById('m-us-label').textContent = cfg.usLabel;
    document.getElementById('m-saved-label').textContent = cfg.savedLabel;
    document.getElementById('m-anchor-label').textContent = cfg.anchorLabel;
    document.getElementById('drawer-kicker').textContent = cfg.drawerKicker;
    document.getElementById('drawer-title').textContent = cfg.drawerTitle;
    document.getElementById('footer-meta').textContent = cfg.footerMeta;

    // Caps
    var capEl = document.getElementById('cap-toggle');
    capEl.innerHTML = cfg.caps.map(function (c) {
      return '<button type="button" class="cap-btn" data-cap="' + c.value + '" aria-pressed="false">' + c.label + '</button>';
    }).join('');

    // Presets
    var presetEl = document.getElementById('preset-bar');
    presetEl.innerHTML =
      '<span class="preset-label">Presets:</span>' +
      Object.keys(cfg.presets).map(function (k) {
        var p = cfg.presets[k];
        return '<button type="button" class="preset-chip' + (k === 'clear' ? ' is-clear' : '') + '" data-preset="' + k + '">' + p.label + '</button>';
      }).join('');

    // Straight Talk
    var st = cfg.straightTalk;
    document.getElementById('straight-talk').innerHTML =
      '<div class="straight-talk-media">' +
        '<img src="' + st.image + '" alt="' + st.alt + '" loading="lazy">' +
        '<span class="straight-talk-caption">' + st.caption + '</span>' +
      '</div>' +
      '<div class="straight-talk-body">' +
        '<span class="callout-pill">' + st.pill + '</span>' +
        '<h2 id="straight-talk-title">' + st.title + '</h2>' +
        '<p class="straight-talk-lead">' + st.lead + '</p>' +
        '<ul class="straight-talk-list">' + st.bullets.map(function (b) { return '<li>' + b + '</li>'; }).join('') + '</ul>' +
        '<p class="straight-talk-foot">' + st.foot + '</p>' +
      '</div>';

    // Filter Pills
    var fpEl = document.getElementById('filter-pills');
    fpEl.innerHTML = cfg.filters.map(function (f) {
      var act = f.id === state.filter;
      return '<button type="button" class="filter-pill' + (act ? ' is-active' : '') + '" data-filter="' + f.id + '" aria-pressed="' + (act ? 'true' : 'false') + '">' + f.label + '</button>';
    }).join('');

    // Catalog
    renderCatalog(cfg);

    // Bonus Specialty Picks
    document.getElementById('sec-bonus').innerHTML =
      '<div class="section-header">' +
        '<div>' +
          '<span class="section-kicker">Optional Add-Ons</span>' +
          '<h2 id="sec-bonus-h">' + cfg.bonusTitle + '</h2>' +
          '<p class="section-desc">' + cfg.bonusDesc + '</p>' +
        '</div>' +
        '<span class="section-badge">' + cfg.bonusItems.length + ' Extras</span>' +
      '</div>' +
      '<div class="bonus-grid">' +
        cfg.bonusItems.map(function (b) {
          return (
            '<article class="bonus-card">' +
              '<div class="bonus-head">' +
                '<h3 class="bonus-title">' + b.title + '</h3>' +
                '<span class="bonus-badge' + (b.free ? ' is-free' : '') + '">' + b.badge + '</span>' +
              '</div>' +
              '<span class="bonus-meta">' + b.meta + '</span>' +
              '<p class="bonus-desc">' + b.desc + '</p>' +
            '</article>'
          );
        }).join('') +
      '</div>';

    // Skip These Traps
    document.getElementById('sec-traps').innerHTML =
      '<div class="section-header">' +
        '<div>' +
          '<span class="section-kicker">Zero-Regret Cuts</span>' +
          '<h2 id="sec-traps-h">' + cfg.trapsTitle + '</h2>' +
          '<p class="section-desc">' + cfg.trapsDesc + '</p>' +
        '</div>' +
        '<span class="section-badge">' + cfg.traps.length + ' Hard Cuts</span>' +
      '</div>' +
      '<div class="traps-grid">' +
        cfg.traps.map(function (t) {
          return (
            '<article class="trap-card">' +
              '<div class="trap-head">' +
                '<h3 class="trap-title">' + t.title + '</h3>' +
                '<span class="trap-pill">' + t.pill + '</span>' +
              '</div>' +
              '<p class="trap-desc">' + t.desc + '</p>' +
              '<p class="trap-alt">\u21b3 Instead: ' + t.alt + '</p>' +
            '</article>'
          );
        }).join('') +
      '</div>';

    // Route-Aligned Store Table
    document.getElementById('sec-route').innerHTML =
      '<div class="section-header">' +
        '<div>' +
          '<span class="section-kicker">Zero-Zigzag Execution</span>' +
          '<h2 id="sec-route-h">' + cfg.routeTitle + '</h2>' +
          '<p class="section-desc">' + cfg.routeDesc + '</p>' +
        '</div>' +
        '<span class="section-badge">' + cfg.routeRows.length + ' Route Stops</span>' +
      '</div>' +
      '<div class="ref-table-wrap"><table class="ref-table">' +
        '<thead><tr>' + cfg.routeHeaders.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead>' +
        '<tbody>' + cfg.routeRows.map(function (r) {
          return '<tr><td>' + r.col1 + '</td><td>' + r.col2 + '</td><td>' + r.col3 + '</td></tr>';
        }).join('') + '</tbody>' +
      '</table></div>';

    // Customs / Tax / Shipping / USDA Matrix
    var rulesHas4 = cfg.rulesHeaders.length === 4;
    document.getElementById('sec-rules').innerHTML =
      '<div class="section-header">' +
        '<div>' +
          '<span class="section-kicker">Airport, Customs &amp; Shipping Compliance</span>' +
          '<h2 id="sec-rules-h">' + cfg.rulesTitle + '</h2>' +
          '<p class="section-desc">' + cfg.rulesDesc + '</p>' +
        '</div>' +
        '<span class="section-badge">2026\u20132027 Verified</span>' +
      '</div>' +
      '<div class="ref-table-wrap"><table class="ref-table">' +
        '<thead><tr>' + cfg.rulesHeaders.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead>' +
        '<tbody>' + cfg.rulesRows.map(function (r) {
          return '<tr><td>' + r.col1 + '</td><td>' + r.col2 + '</td><td>' + r.col3 + '</td>' + (rulesHas4 ? '<td>' + r.col4 + '</td>' : '') + '</tr>';
        }).join('') + '</tbody>' +
      '</table></div>';

    syncUI();
  }

  function renderCatalog(cfg) {
    var root = document.getElementById('catalog-root');
    if (!root) return;

    root.innerHTML = cfg.sections.map(function (sec) {
      var secItems = cfg.items.filter(function (it) { return it.section === sec.id; });
      var cardsHtml = secItems.map(function (it) {
        var save = Math.max(0, it.usPrice - it.jpPrice);
        var mediaClass = 'card-media' + (it.posterCrop ? ' is-poster' : '');
        var badgeClass = 'media-tag' + (it.badgeTone ? ' ' + it.badgeTone : '');
        var packHtml = (it.packBadges || []).map(function (pb) {
          return '<span class="pack-chip' + (pb.tone ? ' ' + pb.tone : '') + '">' + pb.label + '</span>';
        }).join('');
        return (
          '<article class="item-card" data-item-id="' + it.id + '" data-tags="' + (it.tags || []).join(',') + '">' +
            '<div class="' + mediaClass + '">' +
              '<img src="' + it.image + '" alt="' + it.alt + '" loading="lazy">' +
              '<div class="card-media-badges">' +
                '<span class="' + badgeClass + '">' + it.badge + '</span>' +
                '<span class="media-tag is-checked" data-checked-pill hidden>\u2713 In Plan</span>' +
              '</div>' +
            '</div>' +
            '<div class="card-body">' +
              '<div class="card-head">' +
                '<span class="card-where">' + it.where + '</span>' +
                '<h3 class="card-title">' + it.title + '</h3>' +
              '</div>' +
              '<p class="card-desc">' + it.desc + '</p>' +
              '<p class="card-tip">' + it.tip + '</p>' +
              '<div class="card-pack-row">' + packHtml + '</div>' +
              '<div class="card-pricing">' +
                '<div class="price-main">' + fmtUSD(it.jpPrice) + '<span class="price-main-sub">' + cfg.costShort + '</span></div>' +
                '<div class="price-comp">' +
                  '<span class="price-us">~' + fmtUSD(it.usPrice) + ' ' + cfg.usShort + '</span>' +
                  '<span class="price-save">Save ' + fmtUSD(save) + '</span>' +
                '</div>' +
              '</div>' +
              '<button type="button" class="card-toggle-btn" data-toggle-id="' + it.id + '" aria-pressed="false">+ Add to Plan</button>' +
            '</div>' +
          '</article>'
        );
      }).join('');

      return (
        '<section id="' + sec.id + '" class="catalog-section" data-section-id="' + sec.id + '" aria-labelledby="' + sec.id + '-h">' +
          '<div class="section-header">' +
            '<div>' +
              '<span class="section-kicker">' + sec.kicker + '</span>' +
              '<h2 id="' + sec.id + '-h">' + sec.title + '</h2>' +
              '<p class="section-desc">' + sec.desc + '</p>' +
            '</div>' +
            '<span class="section-badge" data-sec-count>' + secItems.length + ' Picks</span>' +
          '</div>' +
          '<div class="cards-grid">' + cardsHtml + '</div>' +
        '</section>'
      );
    }).join('');
  }

  function applyFilter() {
    var cfg = DESTINATIONS[state.dest];
    if (!cfg || cfg.comingSoon) return;
    var activeFilter = state.filter;
    var visibleTotal = 0;

    document.querySelectorAll('.filter-pill').forEach(function (pill) {
      var act = pill.getAttribute('data-filter') === activeFilter;
      pill.classList.toggle('is-active', act);
      pill.setAttribute('aria-pressed', act ? 'true' : 'false');
    });

    document.querySelectorAll('.catalog-section').forEach(function (secEl) {
      var countInSec = 0;
      secEl.querySelectorAll('.item-card').forEach(function (card) {
        var tags = (card.getAttribute('data-tags') || '').split(',');
        var show = activeFilter === 'all' || tags.indexOf(activeFilter) !== -1;
        card.hidden = !show;
        if (show) {
          countInSec++;
          visibleTotal++;
        }
      });
      secEl.hidden = countInSec === 0;
      var badge = secEl.querySelector('[data-sec-count]');
      if (badge) badge.textContent = countInSec + (countInSec === 1 ? ' Pick' : ' Picks');
    });

    var countEl = document.getElementById('filter-count');
    if (countEl) {
      countEl.textContent = 'Showing ' + visibleTotal + ' of ' + cfg.items.length + ' picks';
    }
  }

  function computeTotals(slug) {
    var cfg = DESTINATIONS[slug];
    var selected = state.carts[slug];
    var cap = state.caps[slug];
    var jp = 0;
    var us = 0;
    var list = [];
    var valueAnchors = 0;
    var dutyFreeArt = 0;
    var checkedCount = 0;
    var alcoholCount = 0;
    var uspsItems = 0;
    var hasUspsBox = false;
    var directShipCount = 0;

    cfg.items.forEach(function (it) {
      if (selected.has(it.id)) {
        jp += it.jpPrice;
        us += it.usPrice;
        list.push(it);
        if (it.isValueAnchor) valueAnchors++;
        if (it.isArtDutyFree) dutyFreeArt += it.jpPrice;
        if (it.packType === 'checked') checkedCount++;
        if (it.isAlcohol) alcoholCount++;
        if (it.needsUsps) uspsItems++;
        if (it.isUspsBox) hasUspsBox = true;
        if (it.isDirectShip) directShipCount++;
      }
    });

    var saved = Math.max(0, us - jp);
    var pctSaved = us > 0 ? Math.round((saved / us) * 100) : 0;
    var pctCap = Math.round((jp / cap) * 100);
    var delta = cap - jp;

    return {
      jp: jp, us: us, saved: saved, pctSaved: pctSaved, pctCap: pctCap, delta: delta,
      list: list, valueAnchors: valueAnchors, dutyFreeArt: dutyFreeArt,
      checkedCount: checkedCount, alcoholCount: alcoholCount,
      uspsItems: uspsItems, hasUspsBox: hasUspsBox, directShipCount: directShipCount
    };
  }

  function syncUI() {
    var slug = state.dest;
    var cfg = DESTINATIONS[slug];
    if (!cfg || cfg.comingSoon) return;

    var totals = computeTotals(slug);
    var cap = state.caps[slug];
    var capMeta = cfg.caps.filter(function (c) { return c.value === cap; })[0];
    var capLabel = capMeta ? capMeta.label : fmtUSD(cap);

    document.querySelectorAll('.cap-btn').forEach(function (btn) {
      var isAct = parseInt(btn.getAttribute('data-cap'), 10) === cap;
      btn.classList.toggle('is-active', isAct);
      btn.setAttribute('aria-pressed', isAct ? 'true' : 'false');
    });

    document.querySelectorAll('.preset-chip').forEach(function (btn) {
      var key = btn.getAttribute('data-preset');
      btn.classList.toggle('is-active', key !== 'clear' && key === state.presets[slug]);
    });

    document.getElementById('m-cost').textContent = fmtUSD(totals.jp);
    var elCostSub = document.getElementById('m-cost-sub');
    if (totals.list.length === 0) {
      elCostSub.textContent = 'Select items below or tap a preset';
    } else {
      var deltaText = totals.delta >= 0
        ? fmtUSD(totals.delta) + ' under cap'
        : fmtUSD(Math.abs(totals.delta)) + ' over cap';
      elCostSub.textContent = totals.list.length + ' item' + (totals.list.length === 1 ? '' : 's') +
        (cfg.fxRate ? ' \u00b7 ~' + fmtJPY(totals.jp, cfg.fxRate) : '') + ' \u00b7 ' + deltaText;
    }

    document.getElementById('m-us-val').textContent = fmtUSD(totals.us);
    document.getElementById('m-us-sub').textContent = totals.list.length > 0
      ? (slug === 'japan' ? 'Est. US retail / secondary market' : 'Mainland retail + shipping / bag fees avoided')
      : (slug === 'japan' ? 'Comparable US retail / secondary market' : 'Comparable mainland retail & shipping');

    document.getElementById('m-saved').textContent = fmtUSD(totals.saved);
    document.getElementById('m-saved-sub').textContent = totals.us > 0
      ? totals.pctSaved + '% below US / shipped comp'
      : '0% below US market';

    // Smart Context Tile (Zero Watches!)
    var anchorTile = document.querySelector('.metric-tile.is-anchor');
    var anchorTitle = document.getElementById('m-anchor-title');
    var anchorSub = document.getElementById('m-anchor-sub');
    anchorTile.classList.remove('is-warn');

    if (totals.list.length === 0) {
      anchorTitle.textContent = 'No items selected';
      anchorSub.textContent = slug === 'japan'
        ? 'Add items to check Nov 2026 refund, US duty ($1,600 couple), and checked-bag rules.'
        : 'Add items to check Carry-On safety, USPS Peak Box need ($22 online), and alcohol bans.';
    } else if (slug === 'japan') {
      var dutiable = Math.max(0, totals.jp - totals.dutyFreeArt);
      var overAllowance = Math.max(0, dutiable - 1600);
      var estDuty = Math.round(overAllowance * 0.03);
      var parts = [];
      if (totals.valueAnchors > 0) parts.push(totals.valueAnchors + ' value-hold');
      if (totals.checkedCount > 0) parts.push(totals.checkedCount + ' checked-bag');
      anchorTitle.textContent = estDuty > 0
        ? 'Est. US Duty: ~' + fmtUSD(estDuty) + ' (3% over $1.6k)'
        : '$0 Est. US Duty (<$1.6k couple)';
      anchorSub.textContent = (parts.length ? parts.join(' \u00b7 ') + '. ' : '') +
        (totals.alcoholCount > 0 ? 'Skip HND airside duty-free if flying Air Canada YYZ!' : 'Scan passport at HND T3 kiosk before bag drop.');
      if (totals.alcoholCount > 0) anchorTile.classList.add('is-warn');
    } else {
      if (totals.uspsItems > 0 && !totals.hasUspsBox) {
        anchorTile.classList.add('is-warn');
        anchorTitle.textContent = 'Add USPS Box! (' + totals.uspsItems + ' >3.4 oz)';
        anchorSub.textContent = 'Honey, liliko\u02bbi butter, hot sauce & >3.4 oz beauty get trashed at TSA \u2014 add the $22 online Medium Flat-Rate Box.';
      } else if (totals.directShipCount > 0) {
        anchorTile.classList.add('is-warn');
        anchorTitle.textContent = 'Direct-Ship Spirit Selected';
        anchorSub.textContent = 'Alcohol is illegal in USPS! Use Kuleana 3+ free direct ship or check 1 return bag.';
      } else if (totals.hasUspsBox) {
        anchorTitle.textContent = '1 USPS Peak Box Planned';
        anchorSub.textContent = '$22.02 online / $25.80 counter (saves ~$50+ vs. checked bags). Zero alcohol or flammable diffusers!';
      } else {
        anchorTitle.textContent = '100% Carry-On Safe!';
        anchorSub.textContent = 'Zero checked bags & zero USPS box needed. Keep art flat against your 22\u2033 roller shell.';
      }
    }

    // Progress bar
    var pStatus = document.getElementById('progress-status');
    var pPct = document.getElementById('progress-pct');
    var pFill = document.getElementById('progress-fill');
    var pAria = document.getElementById('progress-bar-aria');
    if (totals.delta >= 0) {
      pStatus.textContent = fmtUSD(totals.jp) + ' of ' + capLabel + ' used (' + fmtUSD(totals.delta) + ' left)';
      pStatus.classList.remove('is-over');
    } else {
      pStatus.textContent = fmtUSD(totals.jp) + ' selected \u2014 ' + fmtUSD(Math.abs(totals.delta)) + ' over ' + capLabel;
      pStatus.classList.add('is-over');
    }
    pPct.textContent = totals.pctCap + '%';
    pFill.style.width = Math.min(100, totals.pctCap) + '%';
    pFill.classList.toggle('is-over', totals.jp > cap);
    pFill.classList.toggle('is-warn', totals.jp <= cap && totals.pctCap >= 88);
    pAria.setAttribute('aria-valuenow', String(Math.min(100, totals.pctCap)));

    // Card state
    var selected = state.carts[slug];
    document.querySelectorAll('.item-card').forEach(function (card) {
      var id = card.getAttribute('data-item-id');
      var isSel = selected.has(id);
      card.classList.toggle('is-selected', isSel);
      var btn = card.querySelector('[data-toggle-id]');
      var pill = card.querySelector('[data-checked-pill]');
      if (btn) {
        btn.textContent = isSel ? '\u2713 Added to Plan' : '+ Add to Plan';
        btn.setAttribute('aria-pressed', isSel ? 'true' : 'false');
      }
      if (pill) pill.hidden = !isSel;
    });

    // Sticky Bottom Dock
    document.getElementById('dock-count').textContent = String(totals.list.length);
    document.getElementById('dock-total').textContent = fmtUSD(totals.jp);
    var dMeta = document.getElementById('dock-cap-meta');
    if (totals.jp > cap) {
      dMeta.textContent = '/ ' + fmtUSD(cap) + ' cap (+' + fmtUSD(totals.jp - cap) + ' over) \u00b7 Save ' + fmtUSD(totals.saved);
      dMeta.classList.add('is-over');
    } else {
      dMeta.textContent = '/ ' + fmtUSD(cap) + ' cap \u00b7 Save ' + fmtUSD(totals.saved);
      dMeta.classList.remove('is-over');
    }

    applyFilter();
    renderDrawerBody(cfg, totals);
  }

  function renderDrawerBody(cfg, totals) {
    var body = document.getElementById('drawer-body');
    if (!body) return;
    if (totals.list.length === 0) {
      body.innerHTML = '<div class="drawer-empty">Your ' + cfg.label + ' shopping plan is empty. Tap any card or preset above to start building.</div>';
      return;
    }

    body.innerHTML = totals.list.map(function (it) {
      var save = Math.max(0, it.usPrice - it.jpPrice);
      var packTag = (it.packBadges && it.packBadges[0]) ? ' \u00b7 ' + it.packBadges[0].label : '';
      return (
        '<div class="drawer-row">' +
          '<div class="drawer-row-left">' +
            '<img class="drawer-thumb" src="' + it.image + '" alt="" width="52" height="38">' +
            '<div>' +
              '<div class="drawer-row-title">' + it.title + '</div>' +
              '<div class="drawer-row-meta">' + it.where + packTag + ' \u00b7 Save ' + fmtUSD(save) + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="drawer-row-right">' +
            '<span class="drawer-price">' + fmtUSD(it.jpPrice) + '</span>' +
            '<button type="button" class="drawer-remove" data-remove-id="' + it.id + '">Remove</button>' +
          '</div>' +
        '</div>'
      );
    }).join('');
  }

  function toggleItem(id) {
    var slug = state.dest;
    var cfg = DESTINATIONS[slug];
    if (!cfg || cfg.comingSoon) return;
    var map = getItemMap(cfg);
    if (!map[id]) return;
    if (state.carts[slug].has(id)) {
      state.carts[slug].delete(id);
    } else {
      state.carts[slug].add(id);
    }
    detectActivePreset(slug);
    saveDestState(slug);
    syncUI();
  }

  function applyPreset(key) {
    var slug = state.dest;
    var cfg = DESTINATIONS[slug];
    if (!cfg || cfg.comingSoon) return;
    var preset = cfg.presets[key];
    if (!preset) return;
    var map = getItemMap(cfg);
    state.carts[slug].clear();
    preset.ids.forEach(function (id) {
      if (map[id]) state.carts[slug].add(id);
    });
    if (preset.cap) state.caps[slug] = preset.cap;
    state.presets[slug] = key === 'clear' ? null : key;
    saveDestState(slug);
    syncUI();
  }

  function switchDest(slug) {
    if (VALID_DESTS.indexOf(slug) === -1 || slug === state.dest) return;
    state.dest = slug;
    state.filter = 'all';
    updateUrlDest(slug);
    renderDestination();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function plainText(s) {
    return String(s || '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&le;/g, '\u2264').replace(/&ge;/g, '\u2265');
  }

  function buildMarkdownPlan() {
    var slug = state.dest;
    var cfg = DESTINATIONS[slug];
    if (!cfg || cfg.comingSoon) return '';
    var totals = computeTotals(slug);
    var lines = [];
    lines.push('# ' + (slug === 'japan' ? 'May 2027 Watch-Free Japan Shopping Plan' : 'Oct\u2013Nov 2027 Hawaii Carry-On Shopping Plan'));
    lines.push('');
    lines.push('- **Budget Cap:** ' + fmtUSD(state.caps[slug]));
    lines.push('- **' + cfg.costLabel + ':** ' + fmtUSD(totals.jp) + (cfg.fxRate ? ' (~' + fmtJPY(totals.jp, cfg.fxRate) + ' at \u00a5160/$1)' : ''));
    lines.push('- **' + cfg.usLabel + ':** ' + fmtUSD(totals.us));
    lines.push('- **' + cfg.savedLabel + ':** ' + fmtUSD(totals.saved) + ' (' + totals.pctSaved + '% saved)');
    lines.push('');

    if (totals.list.length === 0) {
      lines.push('_No items selected yet._');
      return lines.join('\n');
    }

    cfg.sections.forEach(function (sec) {
      var group = totals.list.filter(function (it) { return it.section === sec.id; });
      if (group.length === 0) return;
      lines.push('## ' + sec.title);
      group.forEach(function (it) {
        var save = Math.max(0, it.usPrice - it.jpPrice);
        lines.push('- **' + plainText(it.title) + '** \u2014 ' + fmtUSD(it.jpPrice) + ' (vs ~' + fmtUSD(it.usPrice) + ', save ' + fmtUSD(save) + ') \u00b7 _' + plainText(it.where) + '_');
      });
      lines.push('');
    });

    lines.push(slug === 'japan'
      ? '**Reminders:** Nov 1, 2026 tax-free = pay tax-in, scan passport at HND T3 kiosk BEFORE bag drop. Knife & spirits in checked bags; skip HND airside duty-free if connecting via Air Canada YYZ/YUL. Ukiyo-e prints enter at 0% US duty (HTSUS 9702/9706).'
      : '**Reminders:** USPS Oct\u2013Nov peak Medium Flat-Rate Box is $25.80 retail / $22.02 online. NO alcohol or 70%-ethanol diffusers in USPS! Whole-bean coffee & sealed dry snacks fly carry-on; clear mandatory USDA APHIS Ag X-ray at HNL/KOA.');
    return lines.join('\n');
  }

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
  }

  function copyPlan() {
    var md = buildMarkdownPlan();
    if (!md) return;
    function showFeedback() {
      [document.getElementById('copy-plan-btn'), document.getElementById('drawer-copy-btn')].forEach(function (b) {
        if (!b) return;
        var orig = b.getAttribute('data-orig-label') || b.textContent;
        b.setAttribute('data-orig-label', orig);
        b.textContent = 'Copied Markdown \u2713';
        b.classList.add('is-copied');
        clearTimeout(b._copyTimer);
        b._copyTimer = setTimeout(function () {
          b.textContent = orig;
          b.classList.remove('is-copied');
        }, 2200);
      });
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(md).then(showFeedback).catch(function () {
        fallbackCopy(md);
        showFeedback();
      });
    } else {
      fallbackCopy(md);
      showFeedback();
    }
  }

  function bindGlobalEvents() {
    document.querySelectorAll('[data-dest-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        switchDest(btn.getAttribute('data-dest-tab'));
      });
    });

    document.getElementById('cap-toggle').addEventListener('click', function (e) {
      var btn = e.target.closest('.cap-btn');
      if (!btn) return;
      state.caps[state.dest] = parseInt(btn.getAttribute('data-cap'), 10);
      saveDestState(state.dest);
      syncUI();
    });

    document.getElementById('preset-bar').addEventListener('click', function (e) {
      var btn = e.target.closest('.preset-chip');
      if (!btn) return;
      applyPreset(btn.getAttribute('data-preset'));
    });

    document.getElementById('filter-pills').addEventListener('click', function (e) {
      var btn = e.target.closest('.filter-pill');
      if (!btn) return;
      state.filter = btn.getAttribute('data-filter');
      applyFilter();
    });

    document.getElementById('catalog-root').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-toggle-id]');
      if (!btn) return;
      toggleItem(btn.getAttribute('data-toggle-id'));
    });

    var copyBtn = document.getElementById('copy-plan-btn');
    var drawerCopyBtn = document.getElementById('drawer-copy-btn');
    var drawerClearBtn = document.getElementById('drawer-clear-btn');
    if (copyBtn) copyBtn.addEventListener('click', copyPlan);
    if (drawerCopyBtn) drawerCopyBtn.addEventListener('click', copyPlan);
    if (drawerClearBtn) drawerClearBtn.addEventListener('click', function () { applyPreset('clear'); });

    var drawer = document.getElementById('cart-drawer');
    var openBtn = document.getElementById('open-drawer-btn');
    var reviewBtn = document.getElementById('dock-review-btn');
    var drawerBody = document.getElementById('drawer-body');

    function setDrawer(open) {
      if (!drawer) return;
      drawer.hidden = !open;
      document.body.classList.toggle('drawer-open', open);
      if (openBtn) openBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) {
        var panel = drawer.querySelector('.drawer-panel');
        if (panel) panel.focus();
      }
    }

    if (openBtn) openBtn.addEventListener('click', function () { setDrawer(drawer.hidden); });
    if (reviewBtn) reviewBtn.addEventListener('click', function () { setDrawer(true); });
    document.querySelectorAll('[data-drawer-close]').forEach(function (el) {
      el.addEventListener('click', function () { setDrawer(false); });
    });
    if (drawerBody) {
      drawerBody.addEventListener('click', function (e) {
        var rm = e.target.closest('[data-remove-id]');
        if (!rm) return;
        toggleItem(rm.getAttribute('data-remove-id'));
      });
    }
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drawer && !drawer.hidden) setDrawer(false);
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    state.dest = getDestFromUrl();
    initThemeToggle();
    loadAllState();
    bindGlobalEvents();
    renderDestination();
  });
})();
