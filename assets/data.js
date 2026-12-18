/* Ostara Group — demo catalog and demo sales history.
   All brands, products and sales below are DEMO data for testing the store and reports.
   Replace CATALOG with real products before launch. */
(function () {
  const BRANDS = { /* placeholder brands, used only without catalog-real.js */
    ostara:  { name: 'Ostara',          color: '#2f7a63' },
    verdant: { name: 'Verdant Labs',    color: '#5b8c3a' },
    pure:    { name: 'PureForm',        color: '#3d6fb5' },
    nordic:  { name: 'NordicRoot',      color: '#4a5a8a' },
    sunvale: { name: 'Sunvale',         color: '#d08a2e' },
    apex:    { name: 'Apex Nutrition',  color: '#b04a3c' }
  };

  // launch = days ago the product went on sale (null = before history), w = popularity weight, trend = growth over the period
  const CATALOG = [
    // Magnesium
    { id: 'mg-gly-ost', name: 'Magnesium Glycinate 400 mg',      brand: 'ostara',  cat: 'Magnesium', form: 'Glycinate',   size: '120 capsules', price: 24.99, w: 14, trend: 0.5 },
    { id: 'mg-thr-ost', name: 'Magnesium L-Threonate',           brand: 'ostara',  cat: 'Magnesium', form: 'L-Threonate', size: '90 capsules',  price: 39.99, w: 7,  trend: 1.2 },
    { id: 'mg-cpx-ost', name: 'Magnesium Complex (7 forms)',     brand: 'ostara',  cat: 'Magnesium', form: 'Complex',     size: '120 capsules', price: 29.99, w: 6,  trend: 2.0, launch: 150 },
    { id: 'mg-gly-ver', name: 'Magnesium Bisglycinate Powder',   brand: 'verdant', cat: 'Magnesium', form: 'Glycinate',   size: '250 g',        price: 27.50, w: 5,  trend: 0.2 },
    { id: 'mg-cit-pur', name: 'Magnesium Citrate 200 mg',        brand: 'pure',    cat: 'Magnesium', form: 'Citrate',     size: '180 tablets',  price: 16.99, w: 9,  trend: 0.0 },
    { id: 'mg-mal-pur', name: 'Magnesium Malate 425 mg',         brand: 'pure',    cat: 'Magnesium', form: 'Malate',      size: '120 capsules', price: 21.99, w: 5,  trend: 0.3 },
    { id: 'mg-tau-nor', name: 'Magnesium Taurate',               brand: 'nordic',  cat: 'Magnesium', form: 'Taurate',     size: '90 capsules',  price: 26.99, w: 3,  trend: 0.4 },
    { id: 'mg-oxi-sun', name: 'Magnesium Oxide 500 mg',          brand: 'sunvale', cat: 'Magnesium', form: 'Oxide',       size: '200 tablets',  price: 9.99,  w: 6,  trend: -0.4 },
    { id: 'mg-chl-ver', name: 'Magnesium Chloride Oil Spray',    brand: 'verdant', cat: 'Magnesium', form: 'Chloride',    size: '8 fl oz',      price: 14.99, w: 4,  trend: 0.1 },
    { id: 'mg-gum-sun', name: 'Magnesium Citrate Gummies',       brand: 'sunvale', cat: 'Magnesium', form: 'Citrate',     size: '60 gummies',   price: 18.99, w: 5,  trend: 0.9, launch: 300 },
    { id: 'mg-slp-apx', name: 'Sleep Magnesium + L-Theanine',    brand: 'apex',    cat: 'Magnesium', form: 'Glycinate',   size: '60 capsules',  price: 22.99, w: 6,  trend: 0.6 },
    { id: 'mg-orot-ap', name: 'Magnesium Orotate',               brand: 'apex',    cat: 'Magnesium', form: 'Orotate',     size: '90 capsules',  price: 31.99, w: 2,  trend: 0.2 },
    // Vitamins & minerals
    { id: 'vt-d3k2-os', name: 'Vitamin D3 5000 IU + K2',         brand: 'ostara',  cat: 'Vitamins',  form: 'Vitamin D',   size: '120 softgels', price: 19.99, w: 10, trend: 0.4 },
    { id: 'vt-bcx-pur', name: 'B-Complex (methylated)',          brand: 'pure',    cat: 'Vitamins',  form: 'Vitamin B',   size: '60 capsules',  price: 17.99, w: 6,  trend: 0.3 },
    { id: 'vt-b12-sun', name: 'Vitamin B12 1000 mcg',            brand: 'sunvale', cat: 'Vitamins',  form: 'Vitamin B',   size: '120 lozenges', price: 11.99, w: 5,  trend: 0.0 },
    { id: 'vt-c-ver',   name: 'Vitamin C 1000 mg + Rose Hips',   brand: 'verdant', cat: 'Vitamins',  form: 'Vitamin C',   size: '100 tablets',  price: 13.99, w: 7,  trend: 0.1, flu: true },
    { id: 'vt-zn-nor',  name: 'Zinc Picolinate 30 mg',           brand: 'nordic',  cat: 'Vitamins',  form: 'Zinc',        size: '120 capsules', price: 12.49, w: 5,  trend: 0.2, flu: true },
    { id: 'vt-om3-nor', name: 'Omega-3 Fish Oil 1200 mg',        brand: 'nordic',  cat: 'Vitamins',  form: 'Omega-3',     size: '90 softgels',  price: 28.99, w: 8,  trend: 0.3 },
    { id: 'vt-mlt-apx', name: "Men's Daily Multivitamin",        brand: 'apex',    cat: 'Vitamins',  form: 'Multivitamin',size: '90 tablets',   price: 24.99, w: 5,  trend: 0.1 },
    { id: 'vt-mlw-apx', name: "Women's Daily Multivitamin",      brand: 'apex',    cat: 'Vitamins',  form: 'Multivitamin',size: '90 tablets',   price: 24.99, w: 6,  trend: 0.2 },
    { id: 'vt-fe-sun',  name: 'Gentle Iron Bisglycinate',        brand: 'sunvale', cat: 'Vitamins',  form: 'Iron',        size: '60 capsules',  price: 10.99, w: 3,  trend: 0.0 },
    { id: 'vt-ash-ver', name: 'Ashwagandha KSM-66',              brand: 'verdant', cat: 'Vitamins',  form: 'Adaptogen',   size: '60 capsules',  price: 21.49, w: 4,  trend: 0.8, launch: 420 },
    { id: 'vt-cal-pur', name: 'Calcium + Magnesium + Zinc',      brand: 'pure',    cat: 'Vitamins',  form: 'Mineral blend',size: '100 tablets',  price: 14.49, w: 4,  trend: -0.2 },
    { id: 'vt-elm-ost', name: 'Elderberry + Zinc + Vitamin C',   brand: 'ostara',  cat: 'Vitamins',  form: 'Immune',      size: '60 gummies',   price: 19.49, w: 4,  trend: 0.5, flu: true, launch: 260 }
  ];

  // Real catalog collected from iHerb listings (assets/catalog-real.js) replaces the placeholder list when present
  if (window.OSTARA_REAL) {
    Object.keys(BRANDS).forEach(k => delete BRANDS[k]);
    Object.assign(BRANDS, window.OSTARA_REAL.brands);
    CATALOG.length = 0;
    window.OSTARA_REAL.products.forEach(p => CATALOG.push(p));
  }
  // UPC barcodes: from the brand's official product page (barcode field); Ultra-Mag from the label
  const UPC = {
    'garden-of-li-113268': '658010130899',
    'cymbiotika-vsCBT11878': '850033146073',
    'life-extensi-86453': '737870231417',
    'life-extensi-67051': '737870194569',
    'life-extensi-48803': '737870145912',
    'life-extensi-40244': '737870160397',
    '21st-century-43822': '740985227138',
    'barker-welln-vsBWN17675': '860010141786',
    'bluebonnet-n-63681': '743715006836',
    'bluebonnet-n-99111': '743715007031',
    'carlson-118440': '088395056116',
    'codeage-vsCDG12669': '850049609319',
    'codeage-vsCDG17993': '810196120990',
    'country-life-75751': '015794026815',
    'doctor-s-bes-16567': '753950000872',
    'doctor-s-bes-66423': '753950004085',
    'doctor-s-bes-98032': '753950005167',
    'doctor-s-bes-vsDB1001': '753950000254',
    'doctor-s-bes-vsDB15010': '753950006249',
    'eidon-ionic--26010': '640923000246',
    'enzymedica-vsKT16136': '670480101254',
    'force-factor-vs9Z16147': '810126662415',
    'jarrow-formu-42780': '790011290629',
    'joyspring-145387': '850008889936',
    'kal-103002': '021245618324',
    'kal-112998': '021245390220',
    'kal-73769': '021245813095',
    'life-flo-69890': '645951358918',
    'maryruth-s-115867': '850036700715',
    'maryruth-s-vsMRU11076': '850036700470',
    'maryruth-s-vsMRU16351': '810104623582',
    'megafood-vsMF0033': '051494105382',
    'momentous-vsMOM16768': '850030796189',
    'natrol-vsNO16352': '047469083502',
    'natrol-vsNO16854': '047469085537',
    'natural-fact-47309': '068958016535',
    'natural-stac-vsNST10875': '850038130176',
    'natural-vita-5121': '183405000025',
    'natural-vita-96444': '875534002406',
    'natural-vita-vsN31001': '183405043497',
    'natural-vita-vsN31005': '183405000025',
    'natural-vita-vsN31023': '875534002406',
    'natural-vita-vsN31026': '183405043602',
    'natural-vita-vsN315434': '875534002260',
    'natural-vita-vsN316113': '183405043565',
    'natural-vita-vsN316868': '850068586264',
    'natural-vita-vsN316890': '850074790075',
    'natural-vita-vsN317617': '850068586004',
    'nature-made-70862': '031604012694',
    'nature-s-ans-30642': '083000261732',
    'nature-s-tru-130034': '840093128331',
    'new-chapter-vsCN1090': '727783902436',
    'new-chapter-vsCN12368': '727783904133',
    'new-chapter-vsCN12468': '727783904041',
    'new-chapter-vsCN17370': '727783904621',
    'nutricost-124146': '810014672779',
    'nutricost-139392': '702669934527',
    'pure-encapsu-145681': '766298001746',
    'qunol-vsQUN17558': '850052593315',
    'qunol-vsQUN17560': '850052593513',
    'qunol-vsQUN17561': '898440001769',
    'qunol-vsQUN17695': '860003440780',
    'seeking-heal-109867': '798295549334',
    'snap-supplem-vsSNA16154': '850039253270',
    'solaray-112971': '076280549010',
    'solaray-vsSO0019': '076280895049',
    'solaray-vsSO15038': '076280374025',
    'solaray-vsSO15039': '076280709711',
    'solaray-vsSO1527': '076280045178',
    'solaray-vsSO16867': '076280668636',
    'solaray-vsSO16870': '076280615579',
    'solaray-vsSO1955': '076280463019',
    'source-natur-1415': '021078008033',
    'source-natur-20846': '021078021322',
    'swanson-vita-111022': '087614018089',
    'swanson-vita-116273': '087614020730',
    'swanson-vita-116292': '087614113647',
    'trace-123801': '878941003530',
    'trace-136099': '878941008405',
    'trace-23262': '885631698587',
    'trace-minera-vsTM1100': '878941003530',
    'trace-minera-vsTM11462': '878941008146',
    'trace-minera-vsTM11463': '878941008153',
    'trace-minera-vsTM11702': '878941008405',
    'trace-minera-vsTM16942': '810201740038',
    'trace-minera-vsTM17110': '878941002816',
    'trace-minera-vsTM17620': '810201740014',
    'zhou-nutriti-vsZHU16887': '669191638241'
  };
  CATALOG.forEach(p => { if (UPC[p.id]) p.upc = UPC[p.id]; });

  const CHANNELS = ['Website']; // the store sells only through its own website
  const DAYS = 760; // ~2 years + a margin, so "last 12 months" can be compared with the previous 12

  // --- deterministic RNG so the demo history is the same on every load (per day) ---
  function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  function startOfDay(d) { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; }

  function generate() {
    const rnd = mulberry32(20260618);
    const today = startOfDay(new Date());
    const orders = [];
    let seq = 100000;
    for (let back = DAYS - 1; back >= 0; back--) {
      const day = new Date(today); day.setDate(today.getDate() - back);
      const t = 1 - back / DAYS;               // 0 -> 1 across the history
      const m = day.getMonth(), dom = day.getDate(), dow = day.getDay();
      let f = 1 + 0.9 * t;                      // business growth
      f *= [0.82, 1.08, 1.05, 1.02, 1.0, 0.95, 0.86][dow];
      if (m === 0) f *= 1.3;                    // New Year resolutions
      if (m === 10 && dom >= 24) f *= 1.7;      // Black Friday / Cyber Monday
      if (m === 11 && dom <= 2) f *= 1.5;
      if (m === 6 || m === 7) f *= 0.88;        // summer dip
      if (m === 6 && (dom === 8 || dom === 9)) f *= 2.2; // Prime Day
      const flu = (m >= 9 || m <= 1);
      let n = Math.max(0, Math.round(55 * f * (0.8 + rnd() * 0.4)));
      if (back === 0) n = Math.round(n * Math.min(1, (new Date().getHours() + 1) / 24)); // today: only hours so far

      // product weights for this day
      const weights = CATALOG.map(p => {
        if (SCRIPTED.some(s => s.pid === p.id)) return 0; // sold only through its scripted history
        if (p.launch != null && back > p.launch) return 0;
        let w = p.w * Math.max(0.15, 1 + p.trend * (t - 0.5));
        if (p.launch != null) w *= Math.min(1, (p.launch - back) / 30 + 0.2); // ramp-up after launch
        if (p.flu && flu) w *= 1.8;
        return w;
      });
      const wsum = weights.reduce((a, b) => a + b, 0);
      const pick = () => { let r = rnd() * wsum; for (let i = 0; i < weights.length; i++) { r -= weights[i]; if (r <= 0) return i; } return weights.length - 1; };

      for (let k = 0; k < n; k++) {
        const hourMax = back === 0 ? new Date().getHours() : 23;
        const hour = Math.min(hourMax, Math.floor(Math.pow(rnd(), 0.8) * 16) + 7);
        const ts = new Date(day); ts.setHours(hour, Math.floor(rnd() * 60), 0, 0);
        const cr = rnd();
        const channel = 'Website'; void cr;
        const nLines = rnd() < 0.62 ? 1 : rnd() < 0.75 ? 2 : 3;
        const lines = []; const used = new Set();
        for (let l = 0; l < nLines; l++) {
          const i = pick(); if (used.has(i)) continue; used.add(i);
          const p = CATALOG[i];
          const qty = rnd() < 0.78 ? 1 : rnd() < 0.8 ? 2 : 3;
          const disc = (m === 10 && dom >= 24) || (m === 11 && dom <= 2) ? 0.8 : rnd() < 0.08 ? 0.9 : 1;
          lines.push({ pid: p.id, qty, price: Math.round(p.price * disc * 100) / 100 });
        }
        const total = Math.round(lines.reduce((s, x) => s + x.qty * x.price, 0) * 100) / 100;
        orders.push({ id: 'OG-' + (seq++), ts: ts.getTime(), channel, lines, total, refunded: rnd() < 0.025, demo: true });
      }
    }
    SCRIPTED.forEach((s, i) => scripted(s, orders, mulberry32(777 + i)));
    return orders;
  }

  // Exact sales histories for chosen products: `orders` single-product orders with `units` in total,
  // spread over [from, to] (both days included), slightly growing towards the end. No refunds, list price.
  const SCRIPTED = [
    { pid: 'source-natur-1415', from: '2026-09-17', to: '2026-12-17', orders: 150, units: 180 } // Source Naturals Ultra-Mag, 120 Tablets
  ];
  function scripted(s, orders, rnd) {
    const p = CATALOG.find(x => x.id === s.pid); if (!p) return;
    const from = new Date(s.from + 'T00:00'), to = new Date(s.to + 'T00:00');
    const now = new Date();
    const days = [];
    for (let d = new Date(from); d <= to; d.setDate(d.getDate() + 1)) {
      const end = startOfDay(d).getTime() === startOfDay(now).getTime() ? now.getHours() : 24; // today: only past hours
      if (d <= now && end > 7) days.push({ day: new Date(d), end });
    }
    if (!days.length) return;
    const w = days.map((_, i) => 0.6 + 0.8 * i / Math.max(1, days.length - 1));
    const wsum = w.reduce((a, b) => a + b, 0);
    const qtys = Array.from({ length: s.orders }, (_, i) => 1 + (i < s.units - s.orders ? 1 : 0)); // extra units as 2-packs
    for (let i = qtys.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [qtys[i], qtys[j]] = [qtys[j], qtys[i]]; }
    qtys.forEach((qty, k) => {
      let r = rnd() * wsum, di = 0;
      while ((r -= w[di]) > 0 && di < days.length - 1) di++;
      const { day, end } = days[di];
      const ts = new Date(day); ts.setHours(7 + Math.floor(rnd() * (end - 7)), Math.floor(rnd() * 60), 0, 0);
      orders.push({ id: 'OG-S' + String(k + 1).padStart(4, '0'), ts: Math.min(ts.getTime(), now.getTime() - 60000), channel: 'Website', lines: [{ pid: p.id, qty, price: p.price }], total: Math.round(qty * p.price * 100) / 100, refunded: false, demo: true });
    });
  }

  // orders placed in the demo storefront (kept in this browser only)
  const LS_KEY = 'ostara_store_orders';
  function storeOrders() { try { return JSON.parse(localStorage.getItem(LS_KEY) || '[]'); } catch (e) { return []; } }
  function saveStoreOrder(o) { const all = storeOrders(); all.push(o); localStorage.setItem(LS_KEY, JSON.stringify(all)); }

  let cache = null;
  function allOrders() {
    if (!cache) cache = generate();
    return cache.concat(storeOrders().map(o => ({ ...o, channel: 'Website' }))).sort((a, b) => a.ts - b.ts);
  }

  window.OSTARA = {
    BRANDS, CATALOG, CHANNELS,
    product: id => CATALOG.find(p => p.id === id),
    allOrders, saveStoreOrder, storeOrders,
    clearStoreOrders: () => localStorage.removeItem(LS_KEY),
    fmtMoney: v => '$' + v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  };
})();
