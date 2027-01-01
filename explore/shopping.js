(function () {
  'use strict';

  var STORAGE_THEME = 'travel-theme';
  var STORAGE_CART = 'japan-shopping-cart-v1';
  var STORAGE_CAP = 'japan-shopping-cap-v1';
  var FX_RATE = 162.5;

  var ICON_SUN = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path></svg>';
  var ICON_MOON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>';

  var SECTIONS = [
    {
      id: 'sec-watches',
      kicker: 'Section 1 \u00b7 Value-Hold Anchors',
      title: 'Big-Ticket Value-Hold Anchor: Watches',
      desc: 'Japan\u2019s weak-yen arbitrage and obsessive pre-owned condition standards make Tokyo & Kyoto the best watch-buying market on earth.',
      badge: '6 Verified Options'
    },
    {
      id: 'sec-wall-art',
      kicker: 'Section 2 \u00b7 Frame & Display at Home',
      title: 'Cool \u201cPut It on a Wall & Display at Home\u201d Finds',
      desc: 'What cool, spontaneous travelers actually hang on their walls, display on a bar cart, or mount in the kitchen once back home.',
      badge: '7 Display Pieces'
    },
    {
      id: 'sec-daily',
      kicker: 'Section 3 \u00b7 Everyday Upgrades & Cult Buys',
      title: 'Spontaneous Daily Upgrades, Vintage & Cult Buys',
      desc: 'Buy-it-for-life carry, Kyoto craft, vintage thrifting hauls, and practical Japanese staples you will use every single week.',
      badge: '10 Everyday Wins'
    }
  ];

  var ITEMS = [
    // Section 1: Watches
    {
      id: 'gs-sbgx261-preowned',
      section: 'sec-watches',
      title: 'Pre-Owned Grand Seiko SBGX261',
      where: 'Nakano Broadway \u00b7 Jackroad / Kame-Kichi / Watchnian',
      image: 'explore/media/shopping/grand-seiko.jpg',
      alt: 'Grand Seiko black-dial 9F quartz wristwatch with Zaratsu polished steel case',
      badge: '~95\u2013105% US Retention',
      badgeTone: 'is-hold',
      jpPrice: 1480,
      usPrice: 1850,
      retentionNote: 'Pre-owned SBGX261 (~95\u2013105% US resale floor)',
      isWatchAnchor: true,
      desc: '37mm Zaratsu-polished 9F62 high-accuracy quartz (\u00b110 sec/year) with an ink-black dial. Mint box-and-papers Nakano examples typically trade $1,350\u2013$1,600 tax-free.',
      tip: '<strong>Why it holds value:</strong> First buyer already took the depreciation hit \u2014 trades roughly break-even or above on US watch forums.'
    },
    {
      id: 'gs-sbgr253-preowned',
      section: 'sec-watches',
      title: 'Pre-Owned Grand Seiko SBGR253 Automatic',
      where: 'Nakano Broadway \u00b7 Mechanical Grail',
      image: 'explore/media/shopping/grand-seiko-mech.jpg',
      alt: 'Grand Seiko mechanical timepiece with signature Zaratsu faceted indices and bracelet',
      badge: '~95\u2013105% US Retention',
      badgeTone: 'is-hold',
      jpPrice: 2000,
      usPrice: 2500,
      retentionNote: 'Pre-owned SBGR253 Mechanical Grail (~95\u2013105% US retention)',
      isWatchAnchor: true,
      desc: 'Classic 37mm 9S65 in-house mechanical automatic with exhibition sapphire caseback and 72-hour power reserve \u2014 the purest automatic Grand Seiko entry point.',
      tip: '<strong>Buying tip:</strong> Compare stock online at Jackroad & Kame-Kichi 1\u20132 weeks out; both inspect movements and carry physical passport tax-free.'
    },
    {
      id: 'gs-sbgx261-new',
      section: 'sec-watches',
      title: 'Brand-New Grand Seiko SBGX261',
      where: 'Bic Camera / Yodobashi \u00b7 Ginza & Shinjuku',
      image: 'explore/media/shopping/grand-seiko-new.jpg',
      alt: 'Seiko House Ginza clock tower at Ginza 4-Chome crossing in Tokyo',
      badge: '~80\u201385% Retention',
      badgeTone: '',
      jpPrice: 1850,
      usPrice: 2600,
      retentionNote: 'Brand-new SBGX261 via Bic Camera coupon (~80\u201385% retention)',
      isWatchAnchor: true,
      desc: 'Fresh factory warranty card, full links, and crisp boutique experience \u2014 stacking 10% tax-free with a 7% Bic Camera tourist barcode saves ~$750 vs. US MSRP.',
      tip: '<strong>Straight talk:</strong> Costs ~$370 more than mint Nakano pre-owned, so resale dips slightly, but still beats US retail by nearly 30%.'
    },
    {
      id: 'citizen-nb1050',
      section: 'sec-watches',
      title: 'Citizen NB1050 Japan-Only Automatic',
      where: 'Bic Camera / Yodobashi \u00b7 JDM Exclusive',
      image: 'explore/media/shopping/citizen-watch.jpg',
      alt: 'Japanese Citizen stainless steel wristwatch on brushed metal bracelet',
      badge: '~100%+ US Resale',
      badgeTone: 'is-hold',
      jpPrice: 310,
      usPrice: 450,
      retentionNote: 'JDM Citizen NB1050 (~100%+ US forum resale!)',
      isWatchAnchor: true,
      desc: 'Cult Japan-Domestic-Market 38mm automatic with 9011 hi-beat movement, sapphire crystal, and Duratect scratch-resistant steel \u2014 punches far above $310.',
      tip: '<strong>Best $1k anchor:</strong> Impossible to buy at US retail; clean JDM imports regularly resell for $420\u2013$450 stateside.'
    },
    {
      id: 'seiko-alpinist',
      section: 'sec-watches',
      title: 'Seiko Prospex Alpinist SBDC091 / Speedtimer',
      where: 'Yodobashi / Bic Camera / Nakano',
      image: 'explore/media/shopping/seiko-watch.jpg',
      alt: 'Seiko mechanical sport wristwatch with crisp dial detailing',
      badge: '~85\u201395% Retention',
      badgeTone: 'is-hold',
      jpPrice: 460,
      usPrice: 725,
      retentionNote: 'Seiko Prospex SBDC091 / Speedtimer (~85\u201395% retention)',
      isWatchAnchor: true,
      desc: 'Iconic green-and-gold field Alpinist (200m water resistance, inner compass bezel) or solar panda Speedtimer chronograph at huge JDM savings.',
      tip: '<strong>Coupon stack:</strong> Present your physical passport + 7% store coupon at checkout for instant ~36% savings under US retail.'
    },
    {
      id: 'kuoe-kyoto',
      section: 'sec-watches',
      title: 'Kuoe Kyoto Custom Mechanical',
      where: 'Kuoe Flagship \u00b7 10-Min Walk from Ace Hotel Kyoto',
      image: 'explore/media/shopping/kuoe-watch.jpg',
      alt: 'Exhibition caseback of a compact mechanical automatic wristwatch movement',
      badge: '~70\u201380% Retention',
      badgeTone: '',
      jpPrice: 420,
      usPrice: 540,
      retentionNote: 'Kuoe Kyoto Custom Mechanical (~70\u201380% retention)',
      isWatchAnchor: true,
      desc: 'Independent Kyoto microbrand crafting 35mm vintage-proportioned mechanical field & dress watches \u2014 pick your dial, hands, and strap in their salon.',
      tip: '<strong>Story factor:</strong> Right around the corner from Ace Hotel Kyoto; book a quick salon slot or walk in mid-week.'
    },

    // Section 2: Wall & Display at Home
    {
      id: 'sumo-banzuke',
      section: 'sec-wall-art',
      title: 'Official May 2027 Grand Sumo Banzuke Sheet',
      where: 'Inside Ryogoku Kokugikan \u00b7 Tokyo',
      image: 'explore/media/shopping/sumo-banzuke.jpg',
      alt: 'Official Japanese Grand Sumo Banzuke tournament ranking calligraphy poster',
      badge: 'Best $3 Wall Art',
      badgeTone: 'is-hold',
      posterCrop: true,
      jpPrice: 3,
      usPrice: 35,
      desc: 'Hand-calligraphed official tournament ranking sheet sold inside the arena for ~¥500. Drop it in a thin matte-black frame back home for museum-grade typography.',
      tip: '<strong>Packing tip:</strong> Grab a cheap rigid cardboard poster tube at Loft or Daiso so it stays crease-free in your carry-on.'
    },
    {
      id: 'ukiyoe-print',
      section: 'sec-wall-art',
      title: 'Hand-Pressed Woodblock Prints (Ukiyo-e)',
      where: 'Unsodo (Kyoto, 1891 \u00b7 8m from Ace Hotel) or Mokuhankan',
      image: 'explore/media/shopping/ukiyo-e.jpg',
      alt: 'Traditional Japanese ukiyo-e woodblock print of The Great Wave off Kanagawa by Hokusai',
      badge: 'Cherrywood on Washi',
      badgeTone: '',
      jpPrice: 95,
      usPrice: 195,
      desc: 'Real multi-block hand-pressed prints on mulberry washi paper: classic Hokusai waves, Mt. Fuji, & Kyoto rain at Unsodo, or Edo-style retro Nintendo prints at Mokuhankan (Asakusa).',
      tip: '<strong>Why it hits:</strong> Tactile ink relief you can actually see on a living-room wall \u2014 completely different league from digital posters.'
    },
    {
      id: 'vintage-b2-poster',
      section: 'sec-wall-art',
      title: 'Original Vintage Japanese Movie / Anime B2 Posters',
      where: 'Mandarake \u00b7 Nakano Broadway, Tokyo',
      image: 'explore/media/shopping/vintage-poster.jpg',
      alt: 'Original 1954 Japanese theatrical B2 movie poster for Godzilla with bold red katakana typography',
      badge: '1970s\u201390s Original',
      badgeTone: '',
      posterCrop: true,
      jpPrice: 75,
      usPrice: 180,
      desc: 'Authentic 1970s\u201390s theatrical Japanese B2 posters (Star Wars, Godzilla, Akira, Studio Ghibli, vintage Tokyo jazz) with bold vertical katakana typography.',
      tip: '<strong>Hunt tip:</strong> Check Nakano Broadway\u2019s Mandarake Special / Poster floors right after watch shopping in the same building.'
    },
    {
      id: 'tenugui-scroll',
      section: 'sec-wall-art',
      title: 'Hand-Dyed Tenugui Tapestry or Tenjin-san Antique Scroll',
      where: 'Eirakuya (Kyoto, 1615) / Kamawanu / May 25 Flea Market',
      image: 'explore/media/shopping/kakejiku-scroll.jpg',
      alt: 'Minimalist Japanese calligraphy hanging kakejiku scroll displayed in a quiet wood alcove',
      badge: 'Zero-Glass Wall Art',
      badgeTone: '',
      jpPrice: 45,
      usPrice: 120,
      desc: 'Crisp chusen-dyed cotton tenugui cloth hung from magnetic cedar bars, OR a one-of-one brushed vintage kakejiku hanging scroll from Kyoto\u2019s May 25 Tenjin-san market.',
      tip: '<strong>Travel win:</strong> Rolls up flat inside a sweater \u2014 weighs almost nothing and needs zero custom framing back home.'
    },
    {
      id: 'statement-whisky',
      section: 'sec-wall-art',
      title: 'Statement Bar Bottles \u2014 Japan-Only Whisky & Bourbon',
      where: 'Liquors Hasegawa (Tokyo Stn) / Airport Duty-Free',
      image: 'explore/media/shopping/japanese-whisky.jpg',
      alt: 'Japanese whisky bottles including Hibiki and Yamazaki displayed neatly on a shelf',
      badge: '2-Bottle Bar Cart Pack',
      badgeTone: 'is-hold',
      jpPrice: 135,
      usPrice: 380,
      desc: 'Pick two icons: Hibiki Harmony faceted bottle, Nikka Gold & Gold \u201cSamurai\u201d armored bottle (duty-free!), Wild Turkey 12-Yr (~$65 vs $180 US), Blanton\u2019s Takara Red (~$85 vs $300), or Nikka From The Barrel (~$28).',
      tip: '<strong>Checked bag rule:</strong> Bubble-wrap inside checked suitcases (or buy Samurai/Hibiki past security at Haneda/Narita duty-free).'
    },
    {
      id: 'sakai-petty-knife',
      section: 'sec-wall-art',
      title: '150mm Hand-Forged Sakai Petty Knife',
      where: 'Tower Knives Osaka \u00b7 Right Beside Day 7 Shinsekai',
      image: 'explore/media/shopping/chef-knife.jpg',
      alt: 'Hand-forged Japanese kitchen knife with traditional octagonal wooden handle',
      badge: 'Free Engraving',
      badgeTone: '',
      jpPrice: 145,
      usPrice: 250,
      desc: 'Pairs cleanly next to a full chef knife on a wooden magnetic wall strip. Traditional octagonal wa-handle, razor-thin Sakai bevel, and complimentary kanji/initial engraving.',
      tip: '<strong>Customs & packing:</strong> English-speaking staff lets you test-cut veggies first. Must travel in <em>checked luggage only</em>.'
    },
    {
      id: 'goshuin-daruma',
      section: 'sec-wall-art',
      title: 'Temple Stamp Book (Goshuincho) & Daruma Goal Doll',
      where: 'Kyoto & Tokyo Temples \u00b7 Takasaki / Katsuo-ji',
      image: 'explore/media/shopping/daruma-goshuin.jpg',
      alt: 'Traditional red hand-painted Japanese Daruma goal dolls',
      badge: 'Living Trip Keepsake',
      badgeTone: '',
      jpPrice: 35,
      usPrice: 75,
      desc: 'Monks brush live sumi calligraphy & vermilion shrine seals into an accordion cloth book (~¥500/seal) \u2014 display open on a shelf beside a hand-painted Daruma goal doll.',
      tip: '<strong>Couple ritual:</strong> Paint one Daruma eye together when setting a big shared goal; fill the second eye once you achieve it.'
    },

    // Section 3: Daily Upgrades, Vintage & Cult Buys
    {
      id: 'imabari-towels',
      section: 'sec-daily',
      title: 'Imabari Luxury Bath Towel Set',
      where: 'Imabari Towel Minami-Aoyama / Dept Stores',
      image: 'explore/media/shopping/imabari-towels.jpg',
      alt: 'Stack of plush folded white Japanese cotton bath towels',
      badge: '5-Second Sink Test',
      badgeTone: '',
      jpPrice: 80,
      usPrice: 150,
      desc: 'Ehime-woven cotton certified to sink in water within five seconds \u2014 cloud-soft, hyper-absorbent bath towels that upgrade every single morning back home.',
      tip: '<strong>Quality check:</strong> Look for the official red-and-blue Imabari sewn tag; pairs well with a vacuum compression bag for packing.'
    },
    {
      id: 'vintage-thrifting',
      section: 'sec-daily',
      title: 'Vintage Thrifting Haul (Flea Market + Streetwear)',
      where: 'Tenjin-san (May 25 Kyoto) \u00b7 Koenji \u00b7 Nakazakicho / Horie',
      image: 'explore/media/shopping/tenjinsan.jpg',
      alt: 'Open-air Tenjin-san antique and vintage flea market stalls at Kitano Tenmangu in Kyoto',
      badge: '1,000-Stall Flea + Curated',
      badgeTone: '',
      jpPrice: 220,
      usPrice: 480,
      desc: 'Japan\u2019s immaculate secondhand culture: vintage selvedge denim, Americana work jackets, kimono haori coats, and rare tees across Koenji, Horie, and May 25 Tenjin-san.',
      tip: '<strong>Timing tip:</strong> Hit Tenjin-san early (7:30\u20139:30 AM) with cash in small bills; Koenji & Horie boutiques open around 12:00 PM.'
    },
    {
      id: 'kyoto-ceramics',
      section: 'sec-daily',
      title: 'Kyoto Handmade Ceramics (Kiyomizu-yaki)',
      where: 'Gojo-zaka Pottery Lanes \u00b7 Kyoto',
      image: 'explore/media/shopping/ceramics.jpg',
      alt: 'Handcrafted Japanese glazed ceramic mugs and bowls on a natural table',
      badge: 'Daily Coffee & Ramen',
      badgeTone: '',
      jpPrice: 75,
      usPrice: 175,
      desc: 'Wheel-thrown matcha/coffee mugs, textured sake cups, and deep ramen bowls glazed by local Kyoto studios along quiet Gojo-zaka side streets.',
      tip: '<strong>Pack safely:</strong> Studios wrap ceramics tightly in corrugated kraft paper \u2014 nestle inside rolled clothes in your checked bag.'
    },
    {
      id: 'porter-tanker',
      section: 'sec-daily',
      title: 'Porter-Yoshida & Co. Tanker Bag',
      where: 'Porter Omotesando / Kurachika by Porter',
      image: 'explore/media/shopping/porter-bag.jpg',
      alt: 'Crafted Japanese everyday carry travel bag built for lifelong durability',
      badge: 'Buy-It-For-Life',
      badgeTone: 'is-hold',
      jpPrice: 280,
      usPrice: 460,
      desc: 'Handmade in Japan from flight-jacket MA-1 nylon twill with signature rescue-orange lining. Nearly 40% cheaper in Tokyo than US luxury boutiques.',
      tip: '<strong>Shop move:</strong> Check Porter Flagship Omotesando or Shinjuku Isetan for Japan-exclusive colors & shoulder/daypack silhouettes.'
    },
    {
      id: 'sabae-eyewear',
      section: 'sec-daily',
      title: 'Sabae Artisanal Eyewear / Sunglasses',
      where: 'Kaneko Optical / Hakusan Megane \u00b7 Tokyo & Kyoto',
      image: 'explore/media/shopping/glasses.jpg',
      alt: 'Handcrafted Sabae Japanese titanium and celluloid eyewear frames',
      badge: 'Hand-Finished in Fukui',
      badgeTone: '',
      jpPrice: 250,
      usPrice: 480,
      desc: 'Celluloid and featherweight titanium frames crafted in Sabae, Fukui (where global luxury houses outsource). Custom nose-pad fitting included on the spot.',
      tip: '<strong>Same-day lenses:</strong> Non-prescription tinted sun lenses or basic single-vision can often be fitted in 30\u201360 minutes; bring your Rx.'
    },
    {
      id: 'glanta-rings',
      section: 'sec-daily',
      title: 'gl\u00e4nta Custom Solid 10K Gold Couple Rings',
      where: 'gl\u00e4nta Kyoto \u00b7 Ninenzaka / Sanjo',
      image: 'explore/media/shopping/gold-rings.jpg',
      alt: 'Minimalist hand-hammered solid gold couple bands',
      badge: 'Forged in 15 Mins',
      badgeTone: '',
      jpPrice: 240,
      usPrice: 550,
      desc: 'Pick your exact width, metal (K10 yellow/pink gold or silver), and hammered texture while an artisan shapes, sizes, and polishes a custom pair right in front of you.',
      tip: '<strong>Couple favorite:</strong> Zero reservation stress at their Kyoto walk-in counter; priced for the pair in solid 10K gold.'
    },
    {
      id: 'retro-gameboy',
      section: 'sec-daily',
      title: 'Mint Boxed Retro Nintendo / Game Boy',
      where: 'Mandarake / Surugaya \u00b7 Nakano Broadway & Akihabara',
      image: 'explore/media/shopping/gameboy.jpg',
      alt: 'Classic retro Nintendo Game Boy handheld console in clean collector condition',
      badge: 'Region-Free Handhelds',
      badgeTone: 'is-hold',
      jpPrice: 120,
      usPrice: 240,
      desc: 'Crisp Japanese-box Game Boy Pocket/Color/Advance SP or clean cartridges (Pok\u00e9mon, Zelda, Mario) at half US eBay collector pricing.',
      tip: '<strong>Skip tourist traps:</strong> Super Potato Akihabara is pricey \u2014 Nakano Broadway, Surugaya, and Book-Off outside central wards have way better deals.'
    },
    {
      id: 'japan-sneakers',
      section: 'sec-daily',
      title: 'Japan-Exclusive Sneakers',
      where: 'Onitsuka Tiger Omotesando / White Atelier Converse Harajuku',
      image: 'explore/media/shopping/onitsuka-sneakers.jpg',
      alt: 'Onitsuka Tiger Omotesando flagship storefront in Tokyo',
      badge: 'Nippon Made / Custom',
      badgeTone: '',
      jpPrice: 180,
      usPrice: 265,
      desc: 'Mexico 66 leather colorways unavailable in the US (plus Nippon Made craft editions) or custom-printed All Stars made to order in Harajuku.',
      tip: '<strong>Sizing note:</strong> Sizes above US 10.5 / 28.5cm sell out fastest \u2014 check Omotesando flagship first for full size runs.'
    },
    {
      id: 'pilot-custom-823',
      section: 'sec-daily',
      title: 'Pilot Custom 823 Fountain Pen',
      where: 'Itoya Ginza / Kingdom Note Shinjuku',
      image: 'explore/media/shopping/fountain-pen.jpg',
      alt: 'Pilot Custom fountain pen showing finely engraved 14-karat gold nib on leather desk mat',
      badge: '50% Below US MSRP',
      badgeTone: 'is-hold',
      jpPrice: 165,
      usPrice: 336,
      desc: 'Widely considered the finest everyday 14K gold-nib vacuum-filler fountain pen under $500 \u2014 literally half its $336 US retail price inside Itoya Ginza.',
      tip: '<strong>Bonus pickup:</strong> Grab a bottle of Pilot Iroshizuku ink (~$10 JP vs. $28 US) and test nib sizes (F / M) at Itoya\u2019s pen bar.'
    },
    {
      id: 'cult-practical-pack',
      section: 'sec-daily',
      title: 'Reddit\u2019s Cult Practical Pack',
      where: 'Tokyu Hands / Loft / Uji Tea Shops',
      image: 'explore/media/shopping/matcha-pack.jpg',
      alt: 'Ceremonial green Uji matcha tea powder with carved bamboo chashaku scoop',
      badge: 'Zero-Regret Staples',
      badgeTone: '',
      jpPrice: 65,
      usPrice: 135,
      desc: 'Seki-forged Green Bell Takumi no Waza nail clippers (~$9), featherweight Zojirushi insulated travel mug (~$18), plus ceremonial Uji matcha tins & yuzu kosho spices.',
      tip: '<strong>Gift hack:</strong> Easy stocking-stuffer gifts for family back home \u2014 buy 2\u20133 extra Green Bell clippers while you\u2019re at Loft.'
    }
  ];

  var PRESETS = {
    'smart-1k': {
      cap: 1000,
      label: '$1k Smart Watch + Wall Art',
      ids: [
        'citizen-nb1050',
        'sumo-banzuke',
        'ukiyoe-print',
        'tenugui-scroll',
        'statement-whisky',
        'sakai-petty-knife',
        'goshuin-daruma',
        'kyoto-ceramics',
        'imabari-towels',
        'cult-practical-pack'
      ]
    },
    'grail-2k': {
      cap: 2000,
      label: '$2k Grand Seiko Grail + Wall Art',
      ids: [
        'gs-sbgx261-preowned',
        'sumo-banzuke',
        'ukiyoe-print',
        'vintage-b2-poster',
        'tenugui-scroll',
        'statement-whisky',
        'goshuin-daruma',
        'kyoto-ceramics'
      ]
    },
    'lifestyle-2k': {
      cap: 2000,
      label: '$2k Lifestyle + Wall Art Mix',
      ids: [
        'seiko-alpinist',
        'sumo-banzuke',
        'ukiyoe-print',
        'tenugui-scroll',
        'statement-whisky',
        'sakai-petty-knife',
        'goshuin-daruma',
        'vintage-thrifting',
        'porter-tanker',
        'sabae-eyewear',
        'glanta-rings',
        'imabari-towels'
      ]
    },
    'clear': {
      cap: null,
      label: 'Clear',
      ids: []
    }
  };

  var itemMap = {};
  ITEMS.forEach(function (it) { itemMap[it.id] = it; });

  var state = {
    cap: 1000,
    selected: new Set(),
    activePreset: null
  };

  function fmtUSD(n) {
    return '$' + Math.round(n).toLocaleString('en-US');
  }

  function fmtJPY(usd) {
    var yen = Math.round((usd * FX_RATE) / 100) * 100;
    return '\u00a5' + yen.toLocaleString('en-US');
  }

  function loadState() {
    try {
      var savedCap = parseInt(localStorage.getItem(STORAGE_CAP), 10);
      if (savedCap === 1000 || savedCap === 2000) {
        state.cap = savedCap;
      }
      var raw = localStorage.getItem(STORAGE_CART);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          parsed.forEach(function (id) {
            if (itemMap[id]) state.selected.add(id);
          });
          return;
        }
      }
    } catch (e) {}

    // Default first-visit state: Smart $1k Watch + Wall Art so live dashboard immediately shines
    PRESETS['smart-1k'].ids.forEach(function (id) { state.selected.add(id); });
    state.cap = PRESETS['smart-1k'].cap;
    state.activePreset = 'smart-1k';
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_CART, JSON.stringify(Array.from(state.selected)));
      localStorage.setItem(STORAGE_CAP, String(state.cap));
    } catch (e) {}
  }

  function detectActivePreset() {
    var currentIds = Array.from(state.selected).sort().join(',');
    var found = null;
    Object.keys(PRESETS).forEach(function (key) {
      if (key === 'clear') return;
      var presetIds = PRESETS[key].ids.slice().sort().join(',');
      if (currentIds === presetIds) found = key;
    });
    state.activePreset = found;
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

  function renderCatalog() {
    var root = document.getElementById('catalog-root');
    if (!root) return;

    var html = SECTIONS.map(function (sec) {
      var secItems = ITEMS.filter(function (it) { return it.section === sec.id; });
      var cardsHtml = secItems.map(function (it) {
        var save = Math.max(0, it.usPrice - it.jpPrice);
        var mediaClass = 'card-media' + (it.posterCrop ? ' is-poster' : '');
        var badgeClass = 'media-tag' + (it.badgeTone ? ' ' + it.badgeTone : '');
        return (
          '<article class="item-card" data-item-id="' + it.id + '">' +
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
              '<div class="card-pricing">' +
                '<div class="price-jp">' + fmtUSD(it.jpPrice) + '<span class="price-jp-sub">JP</span></div>' +
                '<div class="price-comp">' +
                  '<span class="price-us">~' + fmtUSD(it.usPrice) + ' US</span>' +
                  '<span class="price-save">Save ' + fmtUSD(save) + '</span>' +
                '</div>' +
              '</div>' +
              '<button type="button" class="card-toggle-btn" data-toggle-id="' + it.id + '" aria-pressed="false">+ Add to Plan</button>' +
            '</div>' +
          '</article>'
        );
      }).join('');

      return (
        '<section id="' + sec.id + '" class="catalog-section" aria-labelledby="' + sec.id + '-h">' +
          '<div class="section-header">' +
            '<div>' +
              '<span class="section-kicker">' + sec.kicker + '</span>' +
              '<h2 id="' + sec.id + '-h">' + sec.title + '</h2>' +
              '<p class="section-desc">' + sec.desc + '</p>' +
            '</div>' +
            '<span class="section-badge">' + sec.badge + '</span>' +
          '</div>' +
          '<div class="cards-grid">' + cardsHtml + '</div>' +
        '</section>'
      );
    }).join('');

    root.innerHTML = html;

    root.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-toggle-id]');
      if (!btn) return;
      var id = btn.getAttribute('data-toggle-id');
      toggleItem(id);
    });
  }

  function toggleItem(id) {
    if (!itemMap[id]) return;
    if (state.selected.has(id)) {
      state.selected.delete(id);
    } else {
      state.selected.add(id);
    }
    detectActivePreset();
    saveState();
    syncUI();
  }

  function applyPreset(key) {
    var preset = PRESETS[key];
    if (!preset) return;
    state.selected.clear();
    preset.ids.forEach(function (id) {
      if (itemMap[id]) state.selected.add(id);
    });
    if (preset.cap) {
      state.cap = preset.cap;
    }
    state.activePreset = key === 'clear' ? null : key;
    saveState();
    syncUI();
  }

  function computeTotals() {
    var jp = 0;
    var us = 0;
    var selectedList = [];
    var watchAnchors = [];

    ITEMS.forEach(function (it) {
      if (state.selected.has(it.id)) {
        jp += it.jpPrice;
        us += it.usPrice;
        selectedList.push(it);
        if (it.isWatchAnchor) watchAnchors.push(it);
      }
    });

    var saved = Math.max(0, us - jp);
    var pctSaved = us > 0 ? Math.round((saved / us) * 100) : 0;
    var pctCap = Math.round((jp / state.cap) * 100);
    var delta = state.cap - jp;

    return {
      jp: jp,
      us: us,
      saved: saved,
      pctSaved: pctSaved,
      pctCap: pctCap,
      delta: delta,
      list: selectedList,
      watchAnchors: watchAnchors
    };
  }

  function syncUI() {
    var totals = computeTotals();
    var capLabel = state.cap === 1000 ? '$1,000 Sweet Spot' : '$2,000 Max Cap';

    // Cap toggle buttons
    document.querySelectorAll('.cap-btn').forEach(function (btn) {
      var isAct = parseInt(btn.getAttribute('data-cap'), 10) === state.cap;
      btn.classList.toggle('is-active', isAct);
      btn.setAttribute('aria-pressed', isAct ? 'true' : 'false');
    });

    // Preset chips
    document.querySelectorAll('.preset-chip').forEach(function (btn) {
      var key = btn.getAttribute('data-preset');
      btn.classList.toggle('is-active', key !== 'clear' && key === state.activePreset);
    });

    // Dashboard metrics
    var elJp = document.getElementById('m-jp-cost');
    var elJpSub = document.getElementById('m-jp-sub');
    var elUs = document.getElementById('m-us-val');
    var elUsSub = document.getElementById('m-us-sub');
    var elSaved = document.getElementById('m-saved');
    var elSavedSub = document.getElementById('m-saved-sub');
    var elAnchorTitle = document.getElementById('m-anchor-title');
    var elAnchorSub = document.getElementById('m-anchor-sub');

    if (elJp) elJp.textContent = fmtUSD(totals.jp);
    if (elJpSub) {
      if (totals.list.length === 0) {
        elJpSub.textContent = 'Select items below or tap a preset';
      } else {
        var deltaText = totals.delta >= 0
          ? fmtUSD(totals.delta) + ' under cap'
          : fmtUSD(Math.abs(totals.delta)) + ' over cap';
        elJpSub.textContent = totals.list.length + ' item' + (totals.list.length === 1 ? '' : 's') + ' \u00b7 ~' + fmtJPY(totals.jp) + ' \u00b7 ' + deltaText;
      }
    }
    if (elUs) elUs.textContent = fmtUSD(totals.us);
    if (elUsSub) {
      elUsSub.textContent = totals.list.length > 0
        ? 'Est. US retail / collector market total'
        : 'Comparable US retail / secondary market';
    }
    if (elSaved) elSaved.textContent = fmtUSD(totals.saved);
    if (elSavedSub) {
      elSavedSub.textContent = totals.us > 0
        ? totals.pctSaved + '% below US market pricing'
        : '0% below US market';
    }

    if (elAnchorTitle && elAnchorSub) {
      if (totals.watchAnchors.length > 0) {
        var primary = totals.watchAnchors[0];
        elAnchorTitle.textContent = totals.watchAnchors.length === 1
          ? primary.badge
          : totals.watchAnchors.length + ' Watches Selected';
        elAnchorSub.textContent = totals.watchAnchors.length === 1
          ? primary.retentionNote
          : totals.watchAnchors.map(function (w) { return w.title.replace(/^Pre-Owned |^Brand-New /, ''); }).join(' + ');
      } else if (totals.list.length > 0) {
        elAnchorTitle.textContent = 'Pure Experience & Lifestyle Cart';
        elAnchorSub.textContent = 'No watch anchor selected \u2014 add a JDM Citizen ($310) or pre-owned Grand Seiko for a 95\u2013105% resale anchor.';
      } else {
        elAnchorTitle.textContent = 'No watch anchor yet';
        elAnchorSub.textContent = 'Add a pre-owned Grand Seiko or JDM Citizen to lock 95\u2013105% resale retention.';
      }
    }

    // Progress bar
    var pStatus = document.getElementById('progress-status');
    var pPct = document.getElementById('progress-pct');
    var pFill = document.getElementById('progress-fill');
    var pAria = document.getElementById('progress-bar-aria');

    if (pStatus) {
      if (totals.delta >= 0) {
        pStatus.textContent = fmtUSD(totals.jp) + ' of ' + capLabel + ' used (' + fmtUSD(totals.delta) + ' left)';
        pStatus.classList.remove('is-over');
      } else {
        pStatus.textContent = fmtUSD(totals.jp) + ' selected \u2014 ' + fmtUSD(Math.abs(totals.delta)) + ' over ' + capLabel;
        pStatus.classList.add('is-over');
      }
    }
    if (pPct) pPct.textContent = totals.pctCap + '%';
    if (pFill) {
      pFill.style.width = Math.min(100, totals.pctCap) + '%';
      pFill.classList.toggle('is-over', totals.jp > state.cap);
      pFill.classList.toggle('is-warn', totals.jp <= state.cap && totals.pctCap >= 88);
    }
    if (pAria) pAria.setAttribute('aria-valuenow', String(Math.min(100, totals.pctCap)));

    // Sync cards
    document.querySelectorAll('.item-card').forEach(function (card) {
      var id = card.getAttribute('data-item-id');
      var isSel = state.selected.has(id);
      card.classList.toggle('is-selected', isSel);
      var btn = card.querySelector('[data-toggle-id]');
      var pill = card.querySelector('[data-checked-pill]');
      if (btn) {
        btn.textContent = isSel ? '\u2713 Added to Plan' : '+ Add to Plan';
        btn.setAttribute('aria-pressed', isSel ? 'true' : 'false');
      }
      if (pill) {
        pill.hidden = !isSel;
      }
    });

    // Sync sticky bottom dock
    var dCount = document.getElementById('dock-count');
    var dTotal = document.getElementById('dock-total');
    var dMeta = document.getElementById('dock-cap-meta');
    if (dCount) dCount.textContent = String(totals.list.length);
    if (dTotal) dTotal.textContent = fmtUSD(totals.jp);
    if (dMeta) {
      if (totals.jp > state.cap) {
        dMeta.textContent = '/ ' + fmtUSD(state.cap) + ' cap (+' + fmtUSD(totals.jp - state.cap) + ' over) \u00b7 Save ' + fmtUSD(totals.saved);
        dMeta.classList.add('is-over');
      } else {
        dMeta.textContent = '/ ' + fmtUSD(state.cap) + ' cap \u00b7 Save ' + fmtUSD(totals.saved);
        dMeta.classList.remove('is-over');
      }
    }

    renderDrawerBody(totals);
  }

  function renderDrawerBody(totals) {
    var body = document.getElementById('drawer-body');
    if (!body) return;
    if (totals.list.length === 0) {
      body.innerHTML = '<div class="drawer-empty">Your shopping plan is empty. Tap any card or pick one of the presets above to start building.</div>';
      return;
    }

    body.innerHTML = totals.list.map(function (it) {
      var save = Math.max(0, it.usPrice - it.jpPrice);
      return (
        '<div class="drawer-row">' +
          '<div class="drawer-row-left">' +
            '<img class="drawer-thumb" src="' + it.image + '" alt="" width="48" height="36">' +
            '<div>' +
              '<div class="drawer-row-title">' + it.title + '</div>' +
              '<div class="drawer-row-meta">' + it.where + ' \u00b7 Save ' + fmtUSD(save) + ' vs US</div>' +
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

  function buildMarkdownPlan() {
    var totals = computeTotals();
    var capLabel = state.cap === 1000 ? '$1,000 Sweet Spot' : '$2,000 Max Cap';
    var lines = [];
    lines.push('# May 2027 Japan Shopping Plan');
    lines.push('');
    lines.push('- **Budget Cap:** ' + capLabel);
    lines.push('- **Japan Tax-Free Total:** ' + fmtUSD(totals.jp) + ' (~' + fmtJPY(totals.jp) + ' at \u00a5162.5/$1)');
    lines.push('- **Est. US Market Value:** ' + fmtUSD(totals.us));
    lines.push('- **Instant Japan Arbitrage Saved:** ' + fmtUSD(totals.saved) + ' (' + totals.pctSaved + '% off US)');
    if (totals.watchAnchors.length > 0) {
      lines.push('- **Value-Hold Anchor:** ' + totals.watchAnchors.map(function (w) { return w.retentionNote; }).join('; '));
    }
    lines.push('');

    if (totals.list.length === 0) {
      lines.push('_No items selected yet._');
      return lines.join('\n');
    }

    SECTIONS.forEach(function (sec) {
      var group = totals.list.filter(function (it) { return it.section === sec.id; });
      if (group.length === 0) return;
      lines.push('## ' + sec.title);
      group.forEach(function (it) {
        var save = Math.max(0, it.usPrice - it.jpPrice);
        lines.push('- **' + it.title + '** \u2014 ' + fmtUSD(it.jpPrice) + ' JP (vs ~' + fmtUSD(it.usPrice) + ' US, save ' + fmtUSD(save) + ') \u00b7 _' + it.where + '_');
      });
      lines.push('');
    });

    lines.push('**Packing Reminders:** Physical passport for tax-free (\u00a55,000+); Sakai knives & full whisky bottles in checked luggage; watches, Banzuke sheet, woodblock prints & vintage posters in carry-on.');
    return lines.join('\n');
  }

  function copyPlan(triggerBtn) {
    var md = buildMarkdownPlan();
    function showFeedback() {
      var btns = [document.getElementById('copy-plan-btn'), document.getElementById('drawer-copy-btn')];
      btns.forEach(function (b) {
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

  function initControls() {
    document.querySelectorAll('.cap-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.cap = parseInt(btn.getAttribute('data-cap'), 10);
        saveState();
        syncUI();
      });
    });

    document.querySelectorAll('.preset-chip').forEach(function (btn) {
      btn.addEventListener('click', function () {
        applyPreset(btn.getAttribute('data-preset'));
      });
    });

    var copyBtn = document.getElementById('copy-plan-btn');
    var drawerCopyBtn = document.getElementById('drawer-copy-btn');
    var drawerClearBtn = document.getElementById('drawer-clear-btn');
    if (copyBtn) copyBtn.addEventListener('click', function () { copyPlan(copyBtn); });
    if (drawerCopyBtn) drawerCopyBtn.addEventListener('click', function () { copyPlan(drawerCopyBtn); });
    if (drawerClearBtn) drawerClearBtn.addEventListener('click', function () { applyPreset('clear'); });

    // Cart Drawer open/close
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
      if (e.key === 'Escape' && drawer && !drawer.hidden) {
        setDrawer(false);
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initThemeToggle();
    loadState();
    renderCatalog();
    initControls();
    syncUI();
  });
})();
