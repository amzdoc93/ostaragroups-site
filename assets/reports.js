(function () {
  const O = window.OSTARA;
  const { CATALOG, BRANDS, fmtMoney } = O;
  const $ = id => document.getElementById(id);
  const DAY = 864e5;
  const brandName = b => (BRANDS[b] && BRANDS[b].name) || b;
  const money0 = v => '$' + Math.round(v).toLocaleString('en-US');
  const moneyK = v => v >= 1e6 ? '$' + (v / 1e6).toFixed(v >= 1e7 ? 0 : 1) + 'M' : v >= 1e4 ? '$' + Math.round(v / 1e3) + 'K' : v >= 1e3 ? '$' + (v / 1e3).toFixed(1) + 'K' : '$' + Math.round(v);
  const int = v => Math.round(v).toLocaleString('en-US');
  const sod = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
  const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const fmtD = d => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const pmap = Object.fromEntries(CATALOG.map(p => [p.id, p]));

  let ORDERS = O.allOrders();
  const firstDay = sod(ORDERS[0].ts);

  // ---------- date ranges ----------
  const PRESETS = [
    ['today', 'Today'], ['yesterday', 'Yesterday'], ['7d', 'Last 7 days'], ['30d', 'Last 30 days'],
    ['mtd', 'This month'], ['lm', 'Last month'], ['3m', 'Last 3 months'], ['12m', 'Last 12 months'], ['ytd', 'This year'], ['ly', 'Last year']
  ];
  function presetRange(key) {
    const t = sod(new Date()), tm = addDays(t, 1);
    switch (key) {
      case 'today': return [t, tm];
      case 'yesterday': return [addDays(t, -1), t];
      case '7d': return [addDays(t, -6), tm];
      case '30d': return [addDays(t, -29), tm];
      case 'mtd': return [new Date(t.getFullYear(), t.getMonth(), 1), tm];
      case 'lm': return [new Date(t.getFullYear(), t.getMonth() - 1, 1), new Date(t.getFullYear(), t.getMonth(), 1)];
      case '3m': { const f = new Date(t); f.setMonth(f.getMonth() - 3); return [addDays(f, 1), tm]; }
      case '12m': { const f = new Date(t); f.setFullYear(f.getFullYear() - 1); return [addDays(f, 1), tm]; }
      case 'ytd': return [new Date(t.getFullYear(), 0, 1), tm];
      case 'ly': return [new Date(t.getFullYear() - 1, 0, 1), new Date(t.getFullYear(), 0, 1)];
    }
  }
  // previous period of the same length; calendar presets compare with the previous calendar unit
  function prevRange(key, [f, t]) {
    if (key === 'mtd') { const pf = new Date(f.getFullYear(), f.getMonth() - 1, 1); const len = Math.round((t - f) / DAY); return [pf, addDays(pf, len)]; }
    if (key === 'lm') return [new Date(f.getFullYear(), f.getMonth() - 1, 1), f];
    if (key === 'ytd') { const pf = new Date(f.getFullYear() - 1, 0, 1); const len = Math.round((t - f) / DAY); return [pf, addDays(pf, len)]; }
    if (key === 'ly') return [new Date(f.getFullYear() - 1, 0, 1), f];
    const len = Math.round((t - f) / DAY);
    return [addDays(f, -len), f];
  }

  const S = { preset: '30d', range: presetRange('30d'), cat: '', brand: '', product: '', cmp: true, gran: 'auto', metric: 'gmv', sort: 'gmv', asc: false, pq: '', showTable: false };

  // ---------- filter controls ----------
  [...new Set(CATALOG.map(p => p.cat))].forEach(c => $('fCat').add(new Option(c, c)));
  [...new Set(CATALOG.map(p => p.brand))].sort((a, b) => brandName(a).localeCompare(brandName(b))).forEach(b => $('fBrand').add(new Option(brandName(b), b)));
  function fillProducts() {
    const sel = $('fProduct'), cur = S.product;
    sel.length = 1;
    CATALOG.filter(p => (!S.cat || p.cat === S.cat) && (!S.brand || p.brand === S.brand))
      .sort((a, b) => (brandName(a.brand) + a.name).localeCompare(brandName(b.brand) + b.name))
      .forEach(p => sel.add(new Option(`${brandName(p.brand)} — ${p.name}`, p.id)));
    sel.value = cur;
    if (sel.value !== cur) S.product = '';
  }
  fillProducts();

  $('presets').innerHTML = PRESETS.map(([k, n]) => `<button class="p" data-k="${k}">${n}</button>`).join('');
  $('rangeBtn').addEventListener('click', e => { e.stopPropagation(); $('rangeMenu').classList.toggle('show'); });
  document.addEventListener('click', e => { if (!e.target.closest('.fsel')) $('rangeMenu').classList.remove('show'); });
  $('presets').addEventListener('click', e => {
    const b = e.target.closest('.p'); if (!b) return;
    S.preset = b.dataset.k; S.range = presetRange(S.preset); S.gran = 'auto';
    $('rangeMenu').classList.remove('show'); render();
  });
  $('cFrom').min = $('cTo').min = iso(firstDay);
  $('cFrom').max = $('cTo').max = iso(new Date());
  $('cApply').addEventListener('click', () => {
    const f = $('cFrom').value, t = $('cTo').value;
    if (!f || !t) return;
    let a = sod(new Date(f + 'T00:00')), b = sod(new Date(t + 'T00:00'));
    if (b < a) [a, b] = [b, a];
    S.preset = 'custom'; S.range = [a, addDays(b, 1)]; S.gran = 'auto';
    $('rangeMenu').classList.remove('show'); render();
  });
  $('fCat').onchange = e => { S.cat = e.target.value; fillProducts(); render(); };
  $('fBrand').onchange = e => { S.brand = e.target.value; fillProducts(); render(); };
  $('fProduct').onchange = e => { S.product = e.target.value; render(); };
  $('cmp').onchange = e => { S.cmp = e.target.checked; render(); };
  $('back').onclick = () => { S.product = ''; $('fProduct').value = ''; render(); };
  $('pq').oninput = e => { S.pq = e.target.value.trim().toLowerCase(); drawProducts(); };
  $('toggleTable').onclick = () => { S.showTable = !S.showTable; $('seriesTable').style.display = S.showTable ? 'block' : 'none'; $('toggleTable').textContent = S.showTable ? 'Hide data table' : 'Show data table'; };

  // ---------- aggregation ----------
  const lineMatch = l => { const p = pmap[l.pid]; return p && (!S.product || l.pid === S.product) && (!S.brand || p.brand === S.brand) && (!S.cat || p.cat === S.cat); };

  function aggregate([from, to], bucketOf) {
    const f = +from, t = +to;
    const tot = { gmv: 0, orders: 0, units: 0, refunds: 0, refOrders: 0 };
    const byP = {}, byB = {}, byC = {}, byF = {}, buckets = {}, list = [];
    for (const o of ORDERS) {
      if (o.ts < f) continue; if (o.ts >= t) break;
      let g = 0, u = 0;
      for (const l of o.lines) {
        if (!lineMatch(l)) continue;
        const v = l.qty * l.price, p = pmap[l.pid];
        g += v; u += l.qty;
        const r = byP[l.pid] || (byP[l.pid] = { gmv: 0, units: 0, orders: 0, refunds: 0 });
        r.gmv += v; r.units += l.qty; r.orders++; if (o.refunded) r.refunds += v;
        byB[p.brand] = (byB[p.brand] || 0) + v;
        byF[p.form] = (byF[p.form] || 0) + v;
      }
      if (!u) continue;
      tot.gmv += g; tot.units += u; tot.orders++;
      if (o.refunded) { tot.refunds += g; tot.refOrders++; }
      for (const l of o.lines) if (lineMatch(l)) { const c = pmap[l.pid].cat; byC[c] = (byC[c] || 0) + l.qty * l.price; }
      if (bucketOf) { const k = bucketOf(o.ts); const b = buckets[k] || (buckets[k] = { gmv: 0, orders: 0, units: 0, refunds: 0 }); b.gmv += g; b.orders++; b.units += u; if (o.refunded) b.refunds += g; }
      list.push({ o, g, u });
    }
    tot.net = tot.gmv - tot.refunds;
    tot.aov = tot.orders ? tot.gmv / tot.orders : 0;
    return { tot, byP, byB, byC, byF, buckets, list };
  }

  // ---------- buckets ----------
  function autoGran([f, t]) { const d = (t - f) / DAY; return d <= 2 ? 'hour' : d <= 62 ? 'day' : d <= 190 ? 'week' : 'month'; }
  function grans([f, t]) { const d = (t - f) / DAY; return { hour: d <= 7, day: d <= 400, week: d >= 7, month: d >= 28 }; }
  const weekStart = d => { const x = sod(d); const k = (x.getDay() + 6) % 7; return addDays(x, -k); }; // Monday
  function bucketKeys([f, t], g) {
    const keys = []; let c;
    if (g === 'hour') { c = new Date(f); while (c < t) { keys.push(+c); c = new Date(+c + 3600e3); } }
    else if (g === 'day') { c = sod(f); while (c < t) { keys.push(+c); c = addDays(c, 1); } }
    else if (g === 'week') { c = weekStart(f); while (c < t) { keys.push(+c); c = addDays(c, 7); } }
    else { c = new Date(f.getFullYear(), f.getMonth(), 1); while (c < t) { keys.push(+c); c = new Date(c.getFullYear(), c.getMonth() + 1, 1); } }
    return keys;
  }
  const bucketFn = g => g === 'hour' ? ts => { const d = new Date(ts); d.setMinutes(0, 0, 0); return +d; }
    : g === 'day' ? ts => +sod(ts) : g === 'week' ? ts => +weekStart(ts) : ts => { const d = new Date(ts); return +new Date(d.getFullYear(), d.getMonth(), 1); };
  function bucketLabel(k, g, long) {
    const d = new Date(k);
    if (g === 'hour') return d.toLocaleString('en-US', long ? { month: 'short', day: 'numeric', hour: 'numeric' } : { hour: 'numeric' });
    if (g === 'day') return d.toLocaleDateString('en-US', long ? { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' } : { month: 'short', day: 'numeric' });
    if (g === 'week') return (long ? 'Week of ' : '') + d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', ...(long ? { year: 'numeric' } : {}) });
    return d.toLocaleDateString('en-US', { month: 'short', year: long ? 'numeric' : '2-digit' });
  }

  const METRICS = {
    gmv:    { label: 'GMV', fmt: fmtMoney, axis: moneyK, of: b => b.gmv, hint: 'Gross merchandise value' },
    net:    { label: 'Net sales', fmt: fmtMoney, axis: moneyK, of: b => b.gmv - b.refunds, hint: 'GMV minus refunds' },
    orders: { label: 'Orders', fmt: int, axis: int, of: b => b.orders },
    units:  { label: 'Units sold', fmt: int, axis: int, of: b => b.units },
    aov:    { label: 'Avg order value', fmt: fmtMoney, axis: v => '$' + Math.round(v), of: b => b.orders ? b.gmv / b.orders : 0 },
    refund: { label: 'Refund rate', fmt: v => (v * 100).toFixed(1) + '%', axis: v => (v * 100).toFixed(1) + '%', of: b => b.gmv ? b.refunds / b.gmv : 0, inverse: true }
  };

  function delta(cur, prev, inverse) {
    if (!S.cmp) return '';
    if (!prev) return `<span class="d">no data in previous period</span>`;
    const ch = (cur - prev) / prev;
    const good = inverse ? ch < 0 : ch > 0;
    const arrow = ch > 0 ? '▲' : ch < 0 ? '▼' : '■';
    return `<span class="${Math.abs(ch) < 0.0005 ? '' : good ? 'up' : 'down'}">${arrow} ${(Math.abs(ch) * 100).toFixed(1)}%</span> <span>vs prev.</span>`;
  }

  // ---------- render ----------
  let CUR, PREV, KEYS, PKEYS, GRAN;
  function render() {
    const [f, t] = S.range;
    const pr = prevRange(S.preset, S.range);
    const allowed = grans(S.range);
    GRAN = S.gran === 'auto' || !allowed[S.gran] ? autoGran(S.range) : S.gran;
    KEYS = bucketKeys(S.range, GRAN);
    PKEYS = bucketKeys(pr, GRAN);
    CUR = aggregate(S.range, bucketFn(GRAN));
    PREV = aggregate(pr, bucketFn(GRAN));

    const name = S.preset === 'custom' ? 'Custom range' : PRESETS.find(p => p[0] === S.preset)[1];
    const last = addDays(t, -1);
    $('rangeName').textContent = name;
    $('rangeDates').textContent = +f === +last ? fmtD(f) : `${fmtD(f)} – ${fmtD(last)}`;
    document.querySelectorAll('#presets .p').forEach(b => b.classList.toggle('on', b.dataset.k === S.preset));
    $('cFrom').value = iso(f); $('cTo').value = iso(last);
    $('subtitle').textContent = `${fmtD(f)} – ${fmtD(last)}` + (S.cmp ? `  ·  compared with ${fmtD(pr[0])} – ${fmtD(addDays(pr[1], -1))}` : '');

    // product drill-down header
    const p = S.product && pmap[S.product];
    $('crumb').classList.toggle('show', !!p);
    if (p) { $('crumbT').textContent = `${brandName(p.brand)} — ${p.name}`; $('crumbM').textContent = `${p.cat} · ${p.form} · ${p.size} · list price ${fmtMoney(p.price)}${p.upc ? ' · UPC ' + p.upc : ''}`; }

    // KPI tiles (click = chart metric)
    const c = CUR.tot, q = PREV.tot;
    const vals = { gmv: [c.gmv, q.gmv], net: [c.net, q.net], orders: [c.orders, q.orders], units: [c.units, q.units], aov: [c.aov, q.aov], refund: [c.gmv ? c.refunds / c.gmv : 0, q.gmv ? q.refunds / q.gmv : 0] };
    $('kpis').innerHTML = Object.entries(METRICS).map(([k, m]) => `
      <button class="kpi${S.metric === k ? ' on' : ''}" data-m="${k}" title="${m.hint || m.label}">
        <div class="l">${m.label}</div><div class="v">${m.fmt(vals[k][0])}</div><div class="d">${delta(vals[k][0], vals[k][1], m.inverse)}</div>
      </button>`).join('');

    // granularity
    $('gran').innerHTML = ['hour', 'day', 'week', 'month'].map(g => `<button data-g="${g}" class="${g === GRAN ? 'on' : ''}" ${allowed[g] ? '' : 'disabled'}>${g[0].toUpperCase() + g.slice(1)}</button>`).join('');

    drawChart(); drawBreakdowns(); drawProducts(); drawOrders();
  }
  $('kpis').addEventListener('click', e => { const b = e.target.closest('.kpi'); if (b) { S.metric = b.dataset.m; render(); } });
  $('gran').addEventListener('click', e => { const b = e.target.closest('button'); if (b && !b.disabled) { S.gran = b.dataset.g; render(); } });

  // ---------- line chart (one axis, current solid + previous dashed) ----------
  function niceMax(v) { if (v <= 0) return 1; const e = Math.pow(10, Math.floor(Math.log10(v))); const n = v / e; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * e; }
  function drawChart() {
    const m = METRICS[S.metric];
    const empty = { gmv: 0, orders: 0, units: 0, refunds: 0 };
    const cur = KEYS.map(k => m.of(CUR.buckets[k] || empty));
    const prev = PKEYS.map(k => m.of(PREV.buckets[k] || empty));
    const n = Math.max(KEYS.length, 1);
    $('chartTitle').textContent = `${m.label} by ${GRAN}`;
    $('legend').innerHTML = S.cmp ? `<span><i></i>Selected period</span><span><i class="prev"></i>Previous period</span>` : '';

    const box = $('chart'), W = box.clientWidth || 800, H = box.clientHeight || 300;
    const P = { l: 58, r: 16, t: 12, b: 30 };
    const iw = W - P.l - P.r, ih = H - P.t - P.b;
    const max = niceMax(Math.max(...cur, ...(S.cmp ? prev.slice(0, n) : []), 0) * 1.05);
    const x = i => P.l + (n === 1 ? iw / 2 : (i / (n - 1)) * iw);
    const y = v => P.t + ih - (v / max) * ih;
    const path = arr => arr.slice(0, n).map((v, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join('');
    let s = '';
    for (let i = 0; i <= 4; i++) { const v = (max / 4) * i, yy = y(v).toFixed(1); s += `<line x1="${P.l}" x2="${W - P.r}" y1="${yy}" y2="${yy}" stroke="var(--grid)"/><text x="${P.l - 8}" y="${+yy + 4}" text-anchor="end" font-size="11" fill="var(--text-secondary)">${m.axis(v)}</text>`; }
    const step = Math.max(1, Math.ceil(n / Math.floor(iw / 70)));
    KEYS.forEach((k, i) => { if (i % step === 0) s += `<text x="${x(i)}" y="${H - 8}" text-anchor="middle" font-size="11" fill="var(--text-secondary)">${bucketLabel(k, GRAN)}</text>`; });
    if (S.cmp && prev.length) s += `<path d="${path(prev)}" fill="none" stroke="var(--series-prev)" stroke-width="2" stroke-dasharray="5 4"/>`;
    s += `<path d="${path(cur)}L${x(n - 1)},${y(0)}L${x(0)},${y(0)}Z" fill="var(--series-1)" opacity=".08"/>`;
    s += `<path d="${path(cur)}" fill="none" stroke="var(--series-1)" stroke-width="2" stroke-linejoin="round"/>`;
    if (n <= 40) cur.forEach((v, i) => { s += `<circle cx="${x(i)}" cy="${y(v)}" r="3" fill="var(--series-1)" stroke="#fff" stroke-width="2"/>`; });
    s += `<line id="xh" y1="${P.t}" y2="${P.t + ih}" stroke="var(--text-secondary)" stroke-width="1" opacity="0"/><circle id="xd" r="5" fill="var(--series-1)" stroke="#fff" stroke-width="2" opacity="0"/>`;
    s += `<rect x="${P.l}" y="${P.t}" width="${iw}" height="${ih}" fill="transparent" id="hit"/>`;
    const tip = $('tip');
    box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${m.label} by ${GRAN}">${s}</svg>`;
    box.appendChild(tip);

    const svg = box.querySelector('svg');
    svg.addEventListener('mousemove', e => {
      const r = svg.getBoundingClientRect();
      const mx = (e.clientX - r.left) * (W / r.width);
      const i = Math.max(0, Math.min(n - 1, Math.round(((mx - P.l) / iw) * (n - 1))));
      const xh = svg.querySelector('#xh'), xd = svg.querySelector('#xd');
      xh.setAttribute('x1', x(i)); xh.setAttribute('x2', x(i)); xh.setAttribute('opacity', .4);
      xd.setAttribute('cx', x(i)); xd.setAttribute('cy', y(cur[i])); xd.setAttribute('opacity', 1);
      const b = CUR.buckets[KEYS[i]] || empty;
      tip.innerHTML = `<div class="h">${bucketLabel(KEYS[i], GRAN, true)}</div>
        <div class="row"><span><span class="sw"></span>${m.label}</span><b>${m.fmt(cur[i])}</b></div>
        ${S.cmp && PKEYS[i] != null ? `<div class="row"><span><span class="sw prev"></span>${bucketLabel(PKEYS[i], GRAN, true)}</span><b>${m.fmt(prev[i] || 0)}</b></div>` : ''}
        <div class="row"><span>Orders · units</span><b>${int(b.orders)} · ${int(b.units)}</b></div>`;
      tip.style.display = 'block';
      const px = x(i) * (r.width / W);
      tip.style.left = Math.min(px + 14, r.width - tip.offsetWidth - 4) + 'px';
      tip.style.top = '8px';
    });
    svg.addEventListener('mouseleave', () => { tip.style.display = 'none'; svg.querySelector('#xh').setAttribute('opacity', 0); svg.querySelector('#xd').setAttribute('opacity', 0); });

    // table view of the same series
    $('seriesTable').innerHTML = `<div class="tbl-wrap" style="max-height:320px"><table><thead><tr><th>${GRAN[0].toUpperCase() + GRAN.slice(1)}</th><th class="num">${m.label}</th>${S.cmp ? `<th class="num">Previous</th><th class="num">Change</th>` : ''}<th class="num">Orders</th><th class="num">Units</th></tr></thead><tbody>` +
      KEYS.map((k, i) => { const b = CUR.buckets[k] || empty; const pv = prev[i] || 0; return `<tr><td>${bucketLabel(k, GRAN, true)}</td><td class="num">${m.fmt(cur[i])}</td>${S.cmp ? `<td class="num">${m.fmt(pv)}</td><td class="num">${pv ? delta(cur[i], pv, m.inverse) : '—'}</td>` : ''}<td class="num">${int(b.orders)}</td><td class="num">${int(b.units)}</td></tr>`; }).join('') + '</tbody></table></div>';
  }
  window.addEventListener('resize', () => { clearTimeout(window._rz); window._rz = setTimeout(drawChart, 120); });

  // ---------- breakdown bars ----------
  function bars(el, entries, labelOf, onClick) {
    const max = Math.max(...entries.map(e => e[1]), 1);
    $(el).innerHTML = entries.length ? entries.map(([k, v]) => `
      <div class="bar-row" data-k="${k}" title="${labelOf(k)}: ${fmtMoney(v)}"><span class="nm">${labelOf(k)}</span>
        <div class="bar-track"><div class="bar-fill" style="width:${(v / max * 100).toFixed(1)}%"></div></div>
        <span class="val">${moneyK(v)}</span></div>`).join('') : '<p style="color:var(--muted);font-size:.9rem">No sales in this period.</p>';
    $(el).onclick = e => { const r = e.target.closest('.bar-row'); if (r) onClick(r.dataset.k); };
  }
  function drawBreakdowns() {
    const sorted = o => Object.entries(o).sort((a, b) => b[1] - a[1]);
    bars('byBrand', sorted(CUR.byB), brandName, k => { S.brand = S.brand === k ? '' : k; $('fBrand').value = S.brand; fillProducts(); render(); });
    bars('byCat', sorted(CUR.byC), k => k, k => { S.cat = S.cat === k ? '' : k; $('fCat').value = S.cat; fillProducts(); render(); });
    bars('byForm', sorted(CUR.byF).slice(0, 12), k => k, k => { const t = CATALOG.find(p => p.form === k); if (t) { S.cat = S.cat === t.cat ? '' : t.cat; $('fCat').value = S.cat; fillProducts(); render(); } });
  }

  // ---------- product table ----------
  const COLS = [
    ['name', 'Product'], ['cat', 'Category'], ['units', 'Units', 1], ['orders', 'Orders', 1], ['gmv', 'GMV', 1], ['share', 'Share', 1], ['asp', 'Avg price', 1], ['refunds', 'Refunds', 1], ['chg', 'GMV change', 1]
  ];
  function productRows() {
    const ids = new Set([...Object.keys(CUR.byP), ...(S.cmp ? Object.keys(PREV.byP) : [])]);
    return [...ids].map(id => {
      const p = pmap[id], c = CUR.byP[id] || { gmv: 0, units: 0, orders: 0, refunds: 0 }, pv = (PREV.byP[id] || {}).gmv || 0;
      return { id, p, name: p.name, brand: brandName(p.brand), cat: p.cat, units: c.units, orders: c.orders, gmv: c.gmv, share: CUR.tot.gmv ? c.gmv / CUR.tot.gmv : 0, asp: c.units ? c.gmv / c.units : 0, refunds: c.refunds, prev: pv, chg: pv ? (c.gmv - pv) / pv : (c.gmv ? Infinity : 0) };
    }).filter(r => !S.pq || (r.name + ' ' + r.brand + ' ' + r.p.form + ' ' + (r.p.upc || '')).toLowerCase().includes(S.pq));
  }
  function drawProducts() {
    const rows = productRows();
    const k = S.sort, dir = S.asc ? 1 : -1;
    rows.sort((a, b) => (typeof a[k] === 'string' ? a[k].localeCompare(b[k]) : a[k] - b[k]) * dir);
    const cols = COLS.filter(c => S.cmp || c[0] !== 'chg');
    const chgCell = r => !S.cmp ? '' : r.chg === Infinity ? '<span class="up">new</span>' : !r.prev && !r.gmv ? '—' : `<span class="${r.chg > 0 ? 'up' : r.chg < 0 ? 'down' : ''}">${r.chg > 0 ? '▲' : r.chg < 0 ? '▼' : ''} ${(Math.abs(r.chg) * 100).toFixed(1)}%</span>`;
    const T = rows.reduce((a, r) => ({ units: a.units + r.units, orders: a.orders + r.orders, gmv: a.gmv + r.gmv, refunds: a.refunds + r.refunds, prev: a.prev + r.prev }), { units: 0, orders: 0, gmv: 0, refunds: 0, prev: 0 });
    $('ptable').innerHTML = `<thead><tr>${cols.map(([key, l, num]) => `<th data-s="${key}" class="${num ? 'num' : ''} ${S.sort === key ? 's' + (S.asc ? ' asc' : '') : ''}">${l}</th>`).join('')}</tr></thead>
      <tbody>${rows.map(r => `<tr data-id="${r.id}" class="${r.id === S.product ? 'sel' : ''}">
        <td><div class="pn">${r.name}</div><div class="pb">${r.brand} · ${r.p.form}${r.p.upc ? ` · UPC ${r.p.upc}` : ''}</div></td>
        <td>${r.cat}</td><td class="num">${int(r.units)}</td><td class="num">${int(r.orders)}</td><td class="num"><b>${fmtMoney(r.gmv)}</b></td>
        <td class="num"><div class="share"><span>${(r.share * 100).toFixed(1)}%</span><span class="t"><i style="width:${Math.min(100, r.share * 100 * 3)}%"></i></span></div></td>
        <td class="num">${r.units ? fmtMoney(r.asp) : '—'}</td><td class="num">${r.refunds ? fmtMoney(r.refunds) : '—'}</td>${S.cmp ? `<td class="num">${chgCell(r)}</td>` : ''}</tr>`).join('') || `<tr><td colspan="${cols.length}" style="text-align:center;color:var(--muted);padding:30px">No product sales match these filters.</td></tr>`}</tbody>
      <tfoot><tr><td>Total · ${rows.length} products</td><td></td><td class="num">${int(T.units)}</td><td class="num">${int(T.orders)}</td><td class="num">${fmtMoney(T.gmv)}</td><td class="num">100%</td><td class="num">${T.units ? fmtMoney(T.gmv / T.units) : '—'}</td><td class="num">${fmtMoney(T.refunds)}</td>${S.cmp ? `<td class="num">${T.prev ? delta(T.gmv, T.prev).replace(' <span>vs prev.</span>', '') : '—'}</td>` : ''}</tr></tfoot>`;
  }
  $('ptable').addEventListener('click', e => {
    const th = e.target.closest('th[data-s]');
    if (th) { const k = th.dataset.s; if (S.sort === k) S.asc = !S.asc; else { S.sort = k; S.asc = k === 'name' || k === 'cat'; } drawProducts(); return; }
    const tr = e.target.closest('tbody tr[data-id]');
    if (tr) { S.product = tr.dataset.id; fillProducts(); $('fProduct').value = S.product; render(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  });

  // ---------- recent orders ----------
  function drawOrders() {
    const list = CUR.list.slice(-60).reverse();
    $('otable').innerHTML = `<thead><tr><th>Order</th><th>Date</th><th>Product</th><th class="num">Qty</th><th class="num">Order total</th><th class="num">Matching GMV</th><th>Status</th></tr></thead><tbody>` +
      (list.map(({ o, g }) => `<tr style="cursor:default"><td>${o.id} ${o.demo ? '' : '<span class="pill web">demo store</span>'}</td><td>${new Date(o.ts).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })}</td>
        <td>${o.lines.map(l => { const p = pmap[l.pid]; return p ? `<strong>${p.name}</strong> <span style="color:var(--muted)">· ${brandName(p.brand)}</span>` : l.pid; }).join('<br>')}</td><td class="num">${o.lines.map(l => l.qty).join('<br>')}</td><td class="num">${fmtMoney(o.total)}</td><td class="num">${fmtMoney(g)}</td><td>${o.refunded ? '<span class="pill ref">Refunded</span>' : '<span class="pill">Paid</span>'}</td></tr>`).join('') || '<tr><td colspan="7" style="text-align:center;color:var(--muted);padding:30px">No orders in this period.</td></tr>') + '</tbody>';
  }

  // ---------- CSV ----------
  function csv(name, rows) {
    const s = rows.map(r => r.map(v => /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : v).join(',')).join('\n');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([s], { type: 'text/csv' }));
    a.download = name; a.click();
  }
  const tag = () => `${iso(S.range[0])}_${iso(addDays(S.range[1], -1))}`;
  $('csvProducts').onclick = () => csv(`products_${tag()}.csv`, [['Product', 'UPC', 'Brand', 'Category', 'Form', 'Units', 'Orders', 'GMV', 'Share %', 'Avg price', 'Refunds', 'Previous GMV', 'Change %'],
    ...productRows().sort((a, b) => b.gmv - a.gmv).map(r => [r.name, r.p.upc || '', r.brand, r.cat, r.p.form, r.units, r.orders, r.gmv.toFixed(2), (r.share * 100).toFixed(2), r.asp.toFixed(2), r.refunds.toFixed(2), r.prev.toFixed(2), r.chg === Infinity ? 'new' : (r.chg * 100).toFixed(2)])]);
  $('csvSeries').onclick = () => {
    const empty = { gmv: 0, orders: 0, units: 0, refunds: 0 };
    csv(`timeseries_${GRAN}_${tag()}.csv`, [['Period start', 'GMV', 'Net sales', 'Orders', 'Units', 'Refunds', 'Previous period GMV'],
      ...KEYS.map((k, i) => { const b = CUR.buckets[k] || empty; const p = PREV.buckets[PKEYS[i]] || empty; return [new Date(k).toISOString(), b.gmv.toFixed(2), (b.gmv - b.refunds).toFixed(2), b.orders, b.units, b.refunds.toFixed(2), p.gmv.toFixed(2)]; })]);
  };

  render();
})();
