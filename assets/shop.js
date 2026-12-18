(function () {
  const { CATALOG, BRANDS, fmtMoney } = window.OSTARA;
  const $ = id => document.getElementById(id);
  const brandName = p => (BRANDS[p.brand] && BRANDS[p.brand].name) || p.brand;
  const brandColor = p => (BRANDS[p.brand] && BRANDS[p.brand].color) || '#2f7a63';

  // popularity from the demo sales history (units sold in the last 90 days)
  const pop = {};
  const since = Date.now() - 90 * 864e5;
  window.OSTARA.allOrders().forEach(o => { if (o.ts >= since) o.lines.forEach(l => { pop[l.pid] = (pop[l.pid] || 0) + l.qty; }); });

  // placeholder bottle until official product photos are added (p.img)
  function bottle(p) {
    const c = brandColor(p);
    const label = (p.form || p.cat).replace(/&/g, '&amp;');
    const fs = label.length > 14 ? 7 : label.length > 10 ? 8.5 : 10;
    const isPowder = /powder|flakes|oil|spray|liquid/i.test(p.size + ' ' + p.name);
    return isPowder
      ? `<svg viewBox="0 0 120 140" width="62%" aria-hidden="true"><rect x="22" y="18" width="76" height="16" rx="4" fill="${c}" opacity=".85"/><rect x="16" y="32" width="88" height="96" rx="12" fill="#fff" stroke="${c}" stroke-width="2"/><rect x="16" y="58" width="88" height="44" fill="${c}"/><text x="60" y="80" text-anchor="middle" font-family="Inter,sans-serif" font-size="${fs}" font-weight="600" fill="#fff">${label}</text><text x="60" y="94" text-anchor="middle" font-family="Inter,sans-serif" font-size="7" fill="#fff" opacity=".85">${brandName(p).toUpperCase()}</text></svg>`
      : `<svg viewBox="0 0 120 140" width="56%" aria-hidden="true"><rect x="38" y="6" width="44" height="18" rx="4" fill="${c}" opacity=".85"/><rect x="34" y="22" width="52" height="10" rx="3" fill="#e9e4da"/><rect x="24" y="30" width="72" height="104" rx="16" fill="#fff" stroke="${c}" stroke-width="2"/><rect x="24" y="58" width="72" height="50" fill="${c}"/><text x="60" y="80" text-anchor="middle" font-family="Inter,sans-serif" font-size="${fs}" font-weight="600" fill="#fff">${label}</text><text x="60" y="95" text-anchor="middle" font-family="Inter,sans-serif" font-size="7" fill="#fff" opacity=".85">${brandName(p).toUpperCase()}</text></svg>`;
  }
  const visual = p => p.img ? `<img src="${p.img}" alt="${p.name}" loading="lazy">` : bottle(p);
  const stars = p => p.rating ? `★ ${p.rating.toFixed(1)}${p.review_count ? ` <span style="color:var(--muted)">(${p.review_count.toLocaleString('en-US')})</span>` : ''}` : '';

  // ---------- filters ----------
  const state = { q: '', cats: new Set(), brands: new Set(), form: 'all', min: null, max: null, sort: 'pop' };
  const mgForms = [...new Set(CATALOG.filter(p => p.cat === 'Magnesium').map(p => p.form))].sort();
  const cats = [...new Set(CATALOG.map(p => p.cat))];
  const brands = [...new Set(CATALOG.map(p => p.brand))].sort((a, b) => brandName({ brand: a }).localeCompare(brandName({ brand: b })));

  $('stProducts').textContent = CATALOG.length;
  $('stBrands').textContent = brands.length;
  $('stForms').textContent = mgForms.length;
  $('yr').textContent = new Date().getFullYear();

  $('formsRow').innerHTML = ['all', ...mgForms].map(f => `<button class="form-pill${f === 'all' ? ' on' : ''}" data-form="${f}">${f === 'all' ? 'All products' : 'Magnesium ' + f}</button>`).join('');
  $('formsRow').addEventListener('click', e => {
    const b = e.target.closest('.form-pill'); if (!b) return;
    state.form = b.dataset.form;
    document.querySelectorAll('.form-pill').forEach(x => x.classList.toggle('on', x === b));
    render();
  });

  const chk = (name, val, label, n) => `<label class="chk"><input type="checkbox" name="${name}" value="${val}">${label}<span class="cnt">${n}</span></label>`;
  $('fCat').innerHTML = cats.map(c => chk('cat', c, c, CATALOG.filter(p => p.cat === c).length)).join('');
  $('fBrand').innerHTML = brands.map(b => chk('brand', b, brandName({ brand: b }), CATALOG.filter(p => p.brand === b).length)).join('');
  document.querySelector('aside').addEventListener('change', e => {
    const t = e.target;
    if (t.name === 'cat') t.checked ? state.cats.add(t.value) : state.cats.delete(t.value);
    if (t.name === 'brand') t.checked ? state.brands.add(t.value) : state.brands.delete(t.value);
    render();
  });
  $('pMin').addEventListener('input', e => { state.min = e.target.value === '' ? null : +e.target.value; render(); });
  $('pMax').addEventListener('input', e => { state.max = e.target.value === '' ? null : +e.target.value; render(); });
  $('q').addEventListener('input', e => { state.q = e.target.value.trim().toLowerCase(); render(); });
  $('sort').addEventListener('change', e => { state.sort = e.target.value; render(); });
  $('reset').addEventListener('click', () => {
    state.cats.clear(); state.brands.clear(); state.form = 'all'; state.min = state.max = null; state.q = '';
    document.querySelectorAll('aside input[type=checkbox]').forEach(i => i.checked = false);
    $('pMin').value = $('pMax').value = $('q').value = '';
    document.querySelectorAll('.form-pill').forEach(x => x.classList.toggle('on', x.dataset.form === 'all'));
    render();
  });
  document.querySelectorAll('.nav-links a[data-cat]').forEach(a => a.addEventListener('click', () => {
    state.cats = new Set([a.dataset.cat]);
    document.querySelectorAll('aside input[name=cat]').forEach(i => i.checked = i.value === a.dataset.cat);
    render();
  }));

  function filtered() {
    let list = CATALOG.filter(p =>
      (!state.cats.size || state.cats.has(p.cat)) &&
      (!state.brands.size || state.brands.has(p.brand)) &&
      (state.form === 'all' || (p.cat === 'Magnesium' && p.form === state.form)) &&
      (state.min == null || p.price >= state.min) &&
      (state.max == null || p.price <= state.max) &&
      (!state.q || (p.name + ' ' + brandName(p) + ' ' + p.form + ' ' + p.cat).toLowerCase().includes(state.q)));
    const s = state.sort;
    list.sort((a, b) => s === 'pasc' ? a.price - b.price : s === 'pdesc' ? b.price - a.price : s === 'name' ? a.name.localeCompare(b.name)
      : s === 'rating' ? (b.rating || 0) - (a.rating || 0) : (pop[b.id] || 0) - (pop[a.id] || 0));
    return list;
  }

  function render() {
    const list = filtered();
    const top = new Set(CATALOG.slice().sort((a, b) => (pop[b.id] || 0) - (pop[a.id] || 0)).slice(0, 5).map(p => p.id));
    $('count').textContent = `${list.length} of ${CATALOG.length} products`;
    $('grid').innerHTML = list.length ? list.map(p => `
      <article class="card">
        <div class="thumb" data-open="${p.id}">${visual(p)}${top.has(p.id) ? '<span class="badge">Bestseller</span>' : ''}</div>
        <div class="info">
          <div class="brand">${brandName(p)}</div>
          <div class="name" data-open="${p.id}">${p.name}</div>
          <div class="meta">${[p.strength, p.size].filter(Boolean).join(' · ')}</div>
          <div class="rating">${stars(p)}</div>
          <div class="buy"><span class="price">${fmtMoney(p.price)}</span><button class="add" data-add="${p.id}">Add to cart</button></div>
        </div>
      </article>`).join('') : '<div class="empty">No products match these filters.</div>';
  }

  // ---------- product details ----------
  function openProduct(id) {
    const p = window.OSTARA.product(id);
    $('pdBody').innerHTML = `<div class="pd">
      <div class="thumb">${visual(p)}</div>
      <div class="pd-info">
        <div class="brand">${brandName(p)}</div>
        <h2>${p.name}</h2>
        <div class="rating">${stars(p)}</div>
        ${p.facts && p.facts.length ? `<ul class="facts">${p.facts.map(f => `<li>${f}</li>`).join('')}</ul>` : '<div style="height:16px"></div>'}
        <dl class="spec">
          <dt>Category</dt><dd>${p.cat}</dd>
          <dt>Form</dt><dd>${p.form}</dd>
          ${p.strength ? `<dt>Strength</dt><dd>${p.strength}</dd>` : ''}
          <dt>Size</dt><dd>${p.size}</dd>
          ${p.upc ? `<dt>UPC</dt><dd>${p.upc}</dd>` : ''}
        </dl>
        ${p.img ? `<p class="meta" style="margin:-10px 0 18px">Photo: official product image from ${brandName(p)}.</p>` : ''}
        <div class="buy"><span class="price" style="font-size:1.7rem">${fmtMoney(p.price)}</span><button class="add" data-add="${p.id}" style="padding:12px 22px">Add to cart</button></div>
      </div></div>`;
    show('pdModal');
  }

  // ---------- cart ----------
  const CART_KEY = 'ostara_cart';
  let cart = JSON.parse(localStorage.getItem(CART_KEY) || '{}');
  const saveCart = () => { localStorage.setItem(CART_KEY, JSON.stringify(cart)); drawCart(); };
  const subtotal = () => Object.entries(cart).reduce((s, [id, q]) => s + window.OSTARA.product(id).price * q, 0);

  function drawCart() {
    const ids = Object.keys(cart).filter(id => window.OSTARA.product(id));
    $('cartCount').textContent = ids.reduce((s, id) => s + cart[id], 0);
    $('lines').innerHTML = ids.length ? ids.map(id => { const p = window.OSTARA.product(id); return `
      <div class="line"><div class="mini">${p.img ? `<img src="${p.img}" alt="" style="width:100%;height:100%;object-fit:contain;background:#fff">` : bottle(p)}</div>
        <div><div class="n">${p.name}</div><div class="meta">${brandName(p)}</div>
          <div class="qty"><button data-dec="${id}" aria-label="Decrease">−</button><span>${cart[id]}</span><button data-inc="${id}" aria-label="Increase">+</button></div></div>
        <div style="font-weight:600">${fmtMoney(p.price * cart[id])}</div></div>`; }).join('')
      : '<p style="padding:40px 0;text-align:center;color:var(--muted)">Your cart is empty.</p>';
    $('sub').textContent = fmtMoney(subtotal());
    $('checkoutBtn').disabled = !ids.length;
    $('checkoutBtn').style.opacity = ids.length ? 1 : .4;
  }

  function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2200); }
  function show(id) { $(id).classList.add('show'); $('overlay').classList.add('show'); }
  function hideAll() { ['drawer', 'pdModal', 'coModal'].forEach(id => $(id).classList.remove('show')); $('overlay').classList.remove('show'); }

  document.addEventListener('click', e => {
    const t = e.target;
    const add = t.closest('[data-add]');
    if (add) { const id = add.dataset.add; cart[id] = (cart[id] || 0) + 1; saveCart(); add.textContent = 'Added ✓'; add.classList.add('done'); setTimeout(() => { add.textContent = 'Add to cart'; add.classList.remove('done'); }, 1200); return; }
    const op = t.closest('[data-open]'); if (op) { openProduct(op.dataset.open); return; }
    if (t.dataset.inc) { cart[t.dataset.inc]++; saveCart(); }
    if (t.dataset.dec) { if (--cart[t.dataset.dec] <= 0) delete cart[t.dataset.dec]; saveCart(); }
    if (t.hasAttribute('data-close') || t.id === 'overlay' || t.classList.contains('modal')) hideAll();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') hideAll(); });
  $('cartBtn').addEventListener('click', () => show('drawer'));
  $('checkoutBtn').addEventListener('click', () => { $('drawer').classList.remove('show'); $('coTotal').textContent = fmtMoney(subtotal()); $('coErr').classList.remove('show'); $('coSubmit').disabled = false; $('coSubmit').textContent = 'Continue to payment'; show('coModal'); });
  // Lead capture: the order request goes to LEAD_ENDPOINT, then the customer sees "payment unavailable".
  const LEAD_ENDPOINT = ''; // e.g. https://formsubmit.co/ajax/<your-id>
  $('coForm').addEventListener('submit', async e => {
    e.preventDefault();
    const btn = $('coSubmit'); btn.disabled = true; btn.textContent = 'Processing…';
    const f = Object.fromEntries(new FormData(e.target));
    const items = Object.entries(cart).map(([pid, qty]) => { const p = window.OSTARA.product(pid); return `${qty} × ${p.name} (${p.brand}) — ${fmtMoney(p.price * qty)}`; });
    const lead = { _subject: `New order request — ${f.first_name} ${f.last_name} — ${fmtMoney(subtotal())}`, _template: 'table', _captcha: 'false',
      ...f, items: items.join('\n'), total: fmtMoney(subtotal()), time: new Date().toString() };
    try { localStorage.setItem('ostara_last_lead', JSON.stringify(lead)); } catch (_) {}
    if (LEAD_ENDPOINT) {
      try { await fetch(LEAD_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(lead) }); } catch (_) {}
    } else await new Promise(r => setTimeout(r, 900));
    if (!LEAD_ENDPOINT) $('coErr').innerHTML = '<strong>Payment is temporarily unavailable (error 404).</strong>We couldn\'t process the payment right now. Please try again later.';
    $('coErr').classList.add('show'); btn.textContent = 'Payment unavailable';
  });

  render(); drawCart();
})();
