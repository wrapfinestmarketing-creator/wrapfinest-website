// Film comparison page (compare.html): PPF tiers, Thermoshield X against tint, and the Tesla packages.
// A fast page with no animation, made to be sent to customers. Everything shown comes from src/offers.js.
import './styles.css';
import './compare.css';
import { CONTACT } from './data.js';
import { peso, PPF_SIZES, PPF_SCORES, PPF_FILMS, PPF_NOTE, GLASS_SIZES, GLASS_PRICES, GLASS_SCORES, GLASS_FILMS, TESLA_BUNDLES } from './offers.js';
import { track, sectionView, ga } from './track.js';

const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const params = new URLSearchParams(location.search);
const pick = (list, id, fallback) => (list.some(x => x.id === id) ? id : fallback);
const PAINTS = [{ id: 'any', label: 'Any color' }, { id: 'white', label: 'White' }, { id: 'dark', label: 'Black or dark' }];

const state = {
  size: pick(PPF_SIZES, params.get('size'), 'sedan'),
  paint: pick(PAINTS, params.get('paint'), 'any'),
  film: pick(PPF_FILMS, params.get('film'), 'ultra'),
  gsize: pick(GLASS_SIZES, params.get('gsize'), 'sedan'),
  gfilm: pick(GLASS_FILMS, params.get('gfilm'), 'tx'),
};
const msg = text => `${CONTACT.messenger}?text=${encodeURIComponent(text)}`;
const quoteUrl = svc => `./?svc=${encodeURIComponent(svc)}#quote`;
const sizeLabel = (list, id) => list.find(s => s.id === id).label;

/* ---------- shared pieces ---------- */
function seg(el, options, current, onPick) {
  el.innerHTML = options.map(o => `<button type="button" class="cchip" data-id="${o.id}" aria-pressed="${o.id === current}">${esc(o.label)}</button>`).join('');
  el.onclick = e => { const b = e.target.closest('button[data-id]'); if (b) onPick(b.dataset.id); };
}
const pips = (n, max = 5) => `<span class="pips" aria-hidden="true">${Array.from({ length: max }, (_, i) => `<i${i < n ? ' class="on"' : ''}></i>`).join('')}</span>`;
function bench(el, scores, films, selected) {
  el.innerHTML = scores.map(sc => `
    <section class="cb">
      <h4>${esc(sc.label)}</h4><p>${esc(sc.hint)}</p>
      <ul>${films.map(f => `<li class="${f.id === selected ? 'is-sel' : ''}${f.ours ? '' : ' is-other'}" title="${esc(f.name)}: ${sc.yn ? (f.scores[sc.id] ? 'yes' : 'no') : f.scores[sc.id] + ' out of 5'}">
        <span class="cb__n">${esc(f.short)}</span>${pips(f.scores[sc.id])}<span class="cb__v">${sc.yn ? (f.scores[sc.id] ? 'Yes' : 'No') : `${f.scores[sc.id]}<small>/5</small>`}</span></li>`).join('')}</ul>
    </section>`).join('');
}
const fit = { best: ['★', 'Recommended'], ok: ['✓', 'Fine'], no: ['✕', 'Not recommended'] };
function table(el, head, rows, selCol) {
  el.innerHTML = `<table><thead><tr><th scope="col"></th>${head.map((h, i) => `<th scope="col"${i === selCol ? ' class="is-sel"' : ''}>${esc(h)}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(r => `<tr${r.sel ? ' class="is-selrow"' : ''}><th scope="row">${esc(r.label)}</th>${r.cells.map((c, i) => `<td${i === selCol ? ' class="is-sel"' : ''}>${c}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}
function detail(el, f, { price, priceNote, facts, primary, secondary }) {
  el.innerHTML = `
    <header><div><p class="mono">${f.ours ? 'Selected film' : 'For comparison'}</p><h3>${esc(f.name)}</h3><p class="cdetail__tag">${esc(f.tag)}</p></div>
      <p class="cdetail__price">${price ? `<b>${price}</b>` : ''}<small>${esc(priceNote)}</small></p></header>
    <dl>${facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
    <div class="cdetail__cols">
      <div><h4>Strengths</h4><ul class="plus">${f.good.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>
      <div><h4>Weaknesses</h4><ul class="minus">${f.bad.map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>
    </div>
    <div class="cta-row">${primary ? `<a class="btn btn--primary" href="${primary.href}" target="_blank" rel="noopener">${esc(primary.label)}</a>` : ''}${secondary ? `<a class="btn btn--ghost" href="${secondary.href}">${esc(secondary.label)}</a>` : ''}</div>`;
}
const picked = new Set();
function trackPick(name) { if (picked.has(name)) return; picked.add(name); track('CustomizeProduct', { content_name: name, content_category: 'Film comparison' }); ga('select_item', { item_list_name: 'Film comparison', items: [{ item_name: name }] }); }

/* ---------- paint protection film ---------- */
const PPF_MAX = Math.max(...PPF_FILMS.flatMap(f => (f.price ? Object.values(f.price) : [])));
function paintBadge(f) {
  if (!f.ours) return '<span class="cbadge cbadge--mute">For comparison</span>';
  if (state.paint === 'any') return f.white === 'best' && f.dark === 'best' ? '<span class="cbadge cbadge--best">★ Best for any color</span>' : f.white === 'best' ? '<span class="cbadge">★ Pick for white cars</span>' : f.dark === 'best' ? '<span class="cbadge">★ Pick for dark cars</span>' : '';
  const v = f[state.paint], what = state.paint === 'white' ? 'white' : 'dark cars';
  return v === 'best' ? `<span class="cbadge cbadge--best">★ Recommended for ${what}</span>` : v === 'ok' ? `<span class="cbadge">✓ Fine on ${what}</span>` : `<span class="cbadge cbadge--no">✕ Not for ${what}</span>`;
}
function renderPpf() {
  seg($('#ppfSizes'), PPF_SIZES, state.size, id => { state.size = id; renderPpf(); });
  seg($('#ppfPaints'), PAINTS, state.paint, id => {
    state.paint = id;
    const cur = PPF_FILMS.find(f => f.id === state.film);
    if (id !== 'any' && (!cur.ours || cur[id] === 'no')) state.film = PPF_FILMS.find(f => f.ours && f[id] === 'best').id;   // move off a film we would not put on that color
    renderPpf();
  });
  $('#ppfFilms').innerHTML = PPF_FILMS.map(f => `
    <button type="button" class="cfilm${f.ours ? '' : ' cfilm--other'}" role="option" aria-selected="${f.id === state.film}" data-id="${f.id}">
      <span class="cfilm__name"><b>${esc(f.name)}</b><small>${esc(f.tag)}</small></span>
      <span class="cfilm__price">${f.price ? peso(f.price[state.size]) : `<small>${esc(f.priceNote)}</small>`}</span>
      <span class="cfilm__bar" aria-hidden="true"><i style="width:${f.price ? (f.price[state.size] / PPF_MAX * 100).toFixed(1) : 0}%"></i></span>
      ${paintBadge(f)}
    </button>`).join('');
  $('#ppfFilms').onclick = e => { const b = e.target.closest('[data-id]'); if (!b) return; state.film = b.dataset.id; trackPick(PPF_FILMS.find(f => f.id === state.film).name); renderPpf(); };

  const f = PPF_FILMS.find(x => x.id === state.film), size = sizeLabel(PPF_SIZES, state.size);
  detail($('#ppfDetail'), f, {
    price: f.price ? peso(f.price[state.size]) : '',
    priceNote: f.price ? `Full car, ${size.toLowerCase()} · ${PPF_SIZES.map(s => `${s.label} ${peso(f.price[s.id])}`).join(' · ')}` : 'Cheaper at the start, costs more over the years',
    facts: [['Material', f.material], ['Thickness', f.thickness], ['Coating layer', f.coating], ['Warranty', f.warranty]],
    primary: f.ours ? { label: 'Ask about this film on Messenger', href: msg(`Hi WrapFinest! I'm interested in ${f.name} paint protection film for my ${size.toLowerCase()} (${peso(f.price[state.size])}). My car is a: `) }
      : { label: 'Ask us which film fits your car', href: msg('Hi WrapFinest! Which paint protection film do you recommend for my car? My car is a: ') },
    secondary: { label: 'Get a quote', href: quoteUrl('Paint protection film') },
  });
  bench($('#ppfBench'), PPF_SCORES, PPF_FILMS, state.film);
  table($('#ppfTable'), PPF_FILMS.map(x => x.short), [
    { label: `Price, ${size.toLowerCase()}`, cells: PPF_FILMS.map(x => (x.price ? `<b>${peso(x.price[state.size])}</b>` : esc(x.priceNote))) },
    { label: 'Material', cells: PPF_FILMS.map(x => esc(x.material)) },
    { label: 'Thickness', cells: PPF_FILMS.map(x => esc(x.thickness)) },
    { label: 'Coating layer', cells: PPF_FILMS.map(x => esc(x.coating)) },
    { label: 'Warranty', cells: PPF_FILMS.map(x => esc(x.warranty)) },
    { label: 'White cars', cells: PPF_FILMS.map(x => `${fit[x.white][0]} ${fit[x.white][1]}`) },
    { label: 'Black or dark cars', cells: PPF_FILMS.map(x => `${fit[x.dark][0]} ${fit[x.dark][1]}`) },
  ], PPF_FILMS.findIndex(x => x.id === state.film));
  table($('#ppfPriceTable'), PPF_SIZES.map(z => z.label), PPF_FILMS.filter(x => x.ours).map(x => ({ label: x.name, sel: x.id === state.film, cells: PPF_SIZES.map(z => peso(x.price[z.id])) })), PPF_SIZES.findIndex(z => z.id === state.size));
}

/* ---------- glass ---------- */
const glassPrice = (film, size) => (film === 'tx' ? GLASS_PRICES.tx[size] : film === 'nitro' ? GLASS_PRICES.nitro[size] : null);
function renderGlass() {
  seg($('#glassSizes'), GLASS_SIZES, state.gsize, id => { state.gsize = id; renderGlass(); });
  const s = state.gsize, size = sizeLabel(GLASS_SIZES, s);
  const tiles = [
    { id: 'tx', label: 'Thermoshield X', sub: 'Wrap-around, all windows', v: GLASS_PRICES.tx[s] },
    { id: 'nitro', label: 'Nitro ceramic tint', sub: 'Wrap-around, all windows', v: GLASS_PRICES.nitro[s] },
    { id: 'nitro', label: 'Nitro ceramic tint', sub: 'Panoramic roof only', v: GLASS_PRICES.roof[s] },
  ];
  const max = Math.max(...tiles.map(t => t.v || 0));
  $('#glassPrices').innerHTML = tiles.map(t => `
    <div class="ctile${t.id === state.gfilm ? ' is-sel' : ''}">
      <p class="mono">${esc(t.label)}</p><p class="ctile__v">${t.v ? peso(t.v) : '<small>Ask us</small>'}</p><p class="ctile__s">${esc(t.sub)} · ${esc(size)}</p>
      <span class="cfilm__bar" aria-hidden="true"><i style="width:${t.v ? (t.v / max * 100).toFixed(1) : 0}%"></i></span>
    </div>`).join('');

  $('#glassFilms').innerHTML = GLASS_FILMS.map(f => { const p = glassPrice(f.id, s); return `
    <button type="button" class="cfilm${f.ours ? '' : ' cfilm--other'}" role="option" aria-selected="${f.id === state.gfilm}" data-id="${f.id}">
      <span class="cfilm__name"><b>${esc(f.name)}</b><small>${esc(f.tag)}</small></span>
      <span class="cfilm__price">${p ? peso(p) : `<small>${f.ours ? 'Ask us' : 'Lowest price'}</small>`}</span>
      ${f.ours ? `<span class="cbadge">${esc(f.where)}</span>` : '<span class="cbadge cbadge--mute">For comparison</span>'}
    </button>`; }).join('');
  $('#glassFilms').onclick = e => { const b = e.target.closest('[data-id]'); if (!b) return; state.gfilm = b.dataset.id; trackPick(GLASS_FILMS.find(f => f.id === state.gfilm).name); renderGlass(); };

  const f = GLASS_FILMS.find(x => x.id === state.gfilm), p = glassPrice(f.id, s), roof = f.id === 'nitro' && GLASS_PRICES.roof[s];
  detail($('#glassDetail'), f, {
    price: p ? peso(p) : '',
    priceNote: p ? `Wrap-around, ${size.toLowerCase()}${roof ? ` · panoramic roof only ${peso(roof)}` : ''}` : f.ours ? 'Message us for the price on your car' : 'Cheapest at the start',
    facts: [['Where it sits', f.where], ['Film', f.thickness], ['Install', f.install], ['Warranty', f.warranty]],
    primary: f.ours ? { label: 'Ask about this film on Messenger', href: msg(`Hi WrapFinest! I'm interested in ${f.name} for my ${size.toLowerCase()}${p ? ` (${peso(p)} wrap-around)` : ''}. My car is a: `) }
      : { label: 'Ask us which film fits your car', href: msg('Hi WrapFinest! Should I get Thermoshield X or Nitro tint? My car is a: ') },
    secondary: { label: 'Get a quote', href: quoteUrl(f.id === 'tx' ? 'Thermoshield X' : 'Nano ceramic tint') },
  });
  bench($('#glassBench'), GLASS_SCORES, GLASS_FILMS, state.gfilm);
  const sel = GLASS_FILMS.findIndex(x => x.id === state.gfilm);
  table($('#glassTable'), GLASS_FILMS.map(x => x.short), [
    { label: `Wrap-around, ${size.toLowerCase()}`, cells: GLASS_FILMS.map(x => { const v = glassPrice(x.id, s); return v ? `<b>${peso(v)}</b>` : x.ours ? 'Ask us' : 'Lowest price'; }) },
    { label: 'Where it sits', cells: GLASS_FILMS.map(x => esc(x.where)) },
    { label: 'Film', cells: GLASS_FILMS.map(x => esc(x.thickness)) },
    { label: 'Install', cells: GLASS_FILMS.map(x => esc(x.install)) },
    { label: 'Infrared heat', cells: GLASS_FILMS.map(x => esc(x.heatNum)) },
    { label: 'UV', cells: GLASS_FILMS.map(x => esc(x.uvNum)) },
    { label: 'Panoramic or EV roof', cells: GLASS_FILMS.map(x => esc(x.roof)) },
    { label: 'Warranty', cells: GLASS_FILMS.map(x => esc(x.warranty)) },
  ], sel);
  const cell = v => (v ? peso(v) : 'Ask us');
  table($('#glassPriceTable'), ['Thermoshield X, wrap-around', 'Nitro tint, wrap-around', 'Nitro tint, roof only'],
    GLASS_SIZES.map(z => ({ label: z.label, sel: z.id === s, cells: [cell(GLASS_PRICES.tx[z.id]), cell(GLASS_PRICES.nitro[z.id]), cell(GLASS_PRICES.roof[z.id])] })), -1);
}

/* ---------- Tesla packages ---------- */
function renderTesla() {
  $('#teslaBundles').innerHTML = TESLA_BUNDLES.map(b => { const f = PPF_FILMS.find(x => x.id === b.film); return `
    <article class="cbundle">
      <p class="mono">${esc(f.short)} package</p><h3>${esc(b.name)}</h3><p class="cbundle__price">${peso(b.price)}</p><p class="cbundle__tag">${esc(f.tag)}</p>
      <a class="btn btn--sm btn--ghost" href="${msg(`Hi WrapFinest! I'm interested in the Tesla package: ${b.name} (${peso(b.price)}). My Tesla is a: `)}" target="_blank" rel="noopener">Ask about this package</a>
    </article>`; }).join('');
}

$('#ppfNote').textContent = PPF_NOTE;
renderPpf(); renderGlass(); renderTesla();
$('#endMsg').href = msg('Hi WrapFinest! I saw your film comparison and I would like a recommendation. My car is a: ');

// the page is drawn by this script, so a link to #glass or #tesla is honored once the sections have their height
if (location.hash.length > 1) document.getElementById(decodeURIComponent(location.hash.slice(1).split(/[?&]/)[0]))?.scrollIntoView();
const names = { ppf: 'Compare: PPF films', glass: 'Compare: Thermoshield X and tint', tesla: 'Compare: Tesla packages' };
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { sectionView(names[e.target.id]); io.unobserve(e.target); } }), { threshold: 0.08 });
Object.keys(names).forEach(id => io.observe(document.getElementById(id)));
