// Accessories catalogue + cart. There is no online payment: the cart is sent to WrapFinest as an order request
// (email through FormSubmit), and the shop confirms stock, the final price and the installation date with the customer.
import { MODELS, CATEGORIES, ACCESSORIES, priceFor, imgFor, noteFor, galleryFor, peso } from './accessories.js';
import { track, ga, lead, sourceText } from './track.js';

const $ = (s, r = document) => r.querySelector(s);
const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const KEY = 'wf-inquiry-v1';
const MAX_QTY = 9;

export function initShop({ base, onChange, lightbox, contact, lockScroll }) {
  const grid = $('#shopGrid'), modelEl = $('#shopModel'), catEl = $('#shopCat'), countEl = $('#shopCount');
  const bar = $('#cartBar'), barCount = $('#cartCount'), barTotal = $('#cartTotal');
  const navCart = $('#navCart'), navCount = $('#navCartCount');
  const drawer = $('#cart'), linesEl = $('#cartLines'), emptyEl = $('#cartEmpty'), sumEl = $('#cartSum');
  const toCheckout = $('#cartCheckout'), form = $('#cartForm'), status = $('#cartStatus'), done = $('#cartDone'), view = $('#cartView');
  const state = { model: 'YL', cat: 'all' };
  let cart = [];                                                   // [{ id, model, qty }]
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || '[]');
    if (Array.isArray(saved)) cart = saved.filter(c => ACCESSORIES.some(a => a.id === c.id && a.fit.includes(c.model))).map(c => ({ id: c.id, model: c.model, qty: Math.min(MAX_QTY, Math.max(1, c.qty | 0 || 1)) }));
  } catch { /* storage unavailable */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch { /* ignore */ } };
  const find = (id, model) => cart.find(c => c.id === id && c.model === model);
  const modelLabel = m => MODELS.find(x => x.id === m)?.label || m;
  const item = id => ACCESSORIES.find(x => x.id === id);

  /* ---------- cart contents ---------- */
  function lines() {
    return cart.map(c => {
      const a = item(c.id), p = priceFor(a, c.model);
      return { ...c, name: a.name, cat: a.cat, img: imgFor(a, c.model), price: p, from: !!a.from, label: `${a.name} (${modelLabel(c.model)})`,
        unitText: p == null ? 'Price on request' : (a.from ? 'from ' : '') + peso(p), lineTotal: p == null ? 0 : p * c.qty,
        lineText: p == null ? 'On request' : (a.from ? 'from ' : '') + peso(p * c.qty), priceText: p == null ? 'price on request' : (a.from ? 'from ' : '') + peso(p) };
    });
  }
  function summary() {
    const ls = lines(), count = ls.reduce((s, l) => s + l.qty, 0), total = ls.reduce((s, l) => s + l.lineTotal, 0), open = ls.some(l => l.price == null || l.from);
    const totalText = ls.length ? peso(total) + (open ? '+' : '') : '';
    return { lines: ls, count, total, open, totalText,
      text: ls.map(l => `• ${l.label} × ${l.qty}: ${l.lineText}`).join('\n') + (ls.length ? `\nEstimated total: ${totalText}` : '') };
  }
  // the shape Google Analytics expects for products
  const gaItem = (a, model, qty = 1) => ({ item_id: a.id, item_name: a.name, item_category: a.cat, item_variant: modelLabel(model), price: priceFor(a, model) || 0, quantity: qty, item_brand: 'JDC' });
  const gaItems = () => lines().map(l => gaItem(item(l.id), l.model, l.qty));

  function add(id, model, how = 'catalogue') {
    const a = item(id), c = find(id, model);
    if (c) c.qty = Math.min(MAX_QTY, c.qty + 1); else cart.push({ id, model, qty: 1 });
    save(); renderAll();
    const p = priceFor(a, model) || 0;
    track('AddToCart', { content_name: `${a.name} (${modelLabel(model)})`, content_ids: [id], content_type: 'product', content_category: a.cat, value: p, currency: 'PHP' });
    ga('add_to_cart', { currency: 'PHP', value: p, items: [gaItem(a, model)], add_from: how });
    bump();
  }
  function setQty(id, model, qty) {
    const c = find(id, model); if (!c) return;
    const a = item(id), before = c.qty;
    if (qty <= 0) { cart = cart.filter(x => x !== c); ga('remove_from_cart', { currency: 'PHP', value: (priceFor(a, model) || 0) * before, items: [gaItem(a, model, before)] }); }
    else {
      c.qty = Math.min(MAX_QTY, qty);
      if (c.qty > before) { track('AddToCart', { content_name: `${a.name} (${modelLabel(model)})`, content_ids: [id], content_type: 'product', value: priceFor(a, model) || 0, currency: 'PHP' }); ga('add_to_cart', { currency: 'PHP', value: priceFor(a, model) || 0, items: [gaItem(a, model)] }); }
      else if (c.qty < before) ga('remove_from_cart', { currency: 'PHP', value: priceFor(a, model) || 0, items: [gaItem(a, model)] });
    }
    save(); renderAll();
  }
  function clear() { cart = []; save(); renderAll(); }

  /* ---------- catalogue ---------- */
  function renderGrid() {
    const items = ACCESSORIES.filter(a => a.fit.includes(state.model) && (state.cat === 'all' || a.cat === state.cat));
    grid.innerHTML = '';
    for (const a of items) {
      const p = priceFor(a, state.model), c = find(a.id, state.model), note = noteFor(a, state.model);
      const card = el('article', 'pcard' + (c ? ' is-added' : ''));
      card.innerHTML = `
        <button type="button" class="pcard__img" data-zoom="${a.id}" aria-label="View larger photos of ${a.name}"><img src="${base}media/acc/${imgFor(a, state.model)}.webp" alt="${a.name}" loading="lazy" width="720" height="720" />${a.tag ? `<span class="pcard__tag mono">${a.tag}</span>` : ''}${extras(a)}<span class="pcard__zoom" aria-hidden="true"><svg viewBox="0 0 24 24" width="16" height="16"><circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15.5 15.5L21 21M10.5 7.5v6M7.5 10.5h6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></span></button>
        <div class="pcard__body">
          <h3>${a.name}</h3>
          <p>${a.desc}${note ? ` <em>${note}.</em>` : ''}</p>
          <div class="pcard__foot">
            <span class="pcard__price">${p == null ? '<small>Price</small>On request' : `<small>${a.from ? 'From' : modelLabel(state.model)}</small>${peso(p)}`}</span>
            <button type="button" class="pcard__add" aria-pressed="${!!c}" data-id="${a.id}">${c ? `✓ In cart${c.qty > 1 ? ` × ${c.qty}` : ''} · View` : '+ Add to cart'}</button>
          </div>
        </div>`;
      grid.append(card);
    }
    countEl.textContent = `${items.length} item${items.length === 1 ? '' : 's'} for ${modelLabel(state.model)}`;
  }
  grid.addEventListener('click', e => {
    const b = e.target.closest('.pcard__add');
    if (b) { if (find(b.dataset.id, state.model)) openCart(); else add(b.dataset.id, state.model); return; }
    const z = e.target.closest('[data-zoom]'); if (z) openProduct(z.dataset.zoom);
  });

  // small chips on the card: how many real photos / a video are in the viewer
  function extras(a) {
    const n = (a.photos || []).length, v = a.video && (typeof a.video === 'string' || a.video[state.model]);
    if (!n && !v) return '';
    return `<span class="pcard__more mono">${n ? `${n} real photo${n > 1 ? 's' : ''}` : ''}${n && v ? ' · ' : ''}${v ? 'video' : ''}</span>`;
  }

  // zoom viewer with a product panel (price + add to cart stay in sync with the card)
  function openProduct(id) {
    const a = item(id); if (!a || !lightbox) return;
    const model = state.model, p = priceFor(a, model) || 0;
    track('ViewContent', { content_name: `${a.name} (${modelLabel(model)})`, content_ids: [id], content_type: 'product', content_category: a.cat, value: p, currency: 'PHP' });
    ga('view_item', { currency: 'PHP', value: p, items: [gaItem(a, model)] });
    const panel = host => {
      const pr = priceFor(a, model), c = find(a.id, model), note = noteFor(a, model);
      host.innerHTML = `
        <p class="lb__brand mono"><img src="${base}brand/jdc.webp" alt="" width="40" height="20" /> JDC AI Auto Interesting</p>
        <h3>${a.name}</h3>
        <p class="lb__model mono">For ${modelLabel(model)}${a.tag ? ` · ${a.tag}` : ''}</p>
        <p class="lb__price">${pr == null ? 'Price on request' : `${a.from ? '<small>From</small> ' : ''}${peso(pr)}`}</p>
        <p class="lb__desc">${a.desc}${note ? ` <em>${note}.</em>` : ''}</p>
        <button type="button" class="btn lb__add" aria-pressed="${!!c}">${c ? `✓ In cart${c.qty > 1 ? ` × ${c.qty}` : ''} · View cart` : '+ Add to cart'}</button>
        <p class="lb__fine">Free installation at our bay in Pampanga. Official JDC distributor.</p>`;
      host.querySelector('.lb__add').onclick = () => {
        if (find(a.id, model)) { lightbox.close(); openCart(); }
        else { add(a.id, model, 'viewer'); lightbox.refreshInfo(); }
      };
    };
    lightbox.open(galleryFor(a, model, base), 0, panel);
  }

  const seg = (host, list, key, cls) => list.forEach(o => {
    const b = el('button', cls, o.label); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', String(state[key] === o.id));
    b.onclick = () => {
      state[key] = o.id; [...host.children].forEach(c => c.setAttribute('aria-checked', String(c === b))); renderGrid();
      ga('view_item_list', { item_list_id: `${state.model}-${state.cat}`, item_list_name: `${modelLabel(state.model)} · ${CATEGORIES.find(c => c.id === state.cat)?.label}` });
    };
    host.append(b);
  });
  seg(modelEl, MODELS, 'model', 'seg__btn'); seg(catEl, CATEGORIES, 'cat', 'pill');

  /* ---------- floating bar + top-bar cart button ---------- */
  function renderBar() {
    const s = summary();
    bar.hidden = !s.count; document.body.classList.toggle('has-cart', !!s.count);
    barCount.textContent = `${s.count} item${s.count === 1 ? '' : 's'}`; barTotal.textContent = s.totalText;
    navCart.hidden = !s.count; navCount.textContent = s.count;
    navCart.setAttribute('aria-label', `Cart, ${s.count} item${s.count === 1 ? '' : 's'}`);
    onChange?.(s);
  }
  function bump() { navCart.classList.remove('is-bump'); void navCart.offsetWidth; navCart.classList.add('is-bump'); }
  $('#cartClear').addEventListener('click', clear);
  $('#cartOpen').addEventListener('click', () => openCart());
  navCart.addEventListener('click', () => openCart());

  // hide the floating bar while the quote form or the cart is on screen
  const quote = $('#quote');
  let quoteOn = false;
  if (quote && 'IntersectionObserver' in window) new IntersectionObserver(es => es.forEach(e => { quoteOn = e.isIntersecting; bar.classList.toggle('is-away', quoteOn); }), { threshold: 0.15 }).observe(quote);

  /* ---------- cart drawer ---------- */
  function renderCart() {
    const s = summary();
    emptyEl.hidden = !!s.count; sumEl.hidden = !s.count; toCheckout.hidden = !s.count || !form.hidden;
    linesEl.innerHTML = '';
    for (const l of s.lines) {
      const li = el('li', 'cline');
      li.innerHTML = `
        <img src="${base}media/acc/${l.img}.webp" alt="" width="72" height="72" loading="lazy" />
        <div class="cline__info"><b>${l.name}</b><span class="mono">${modelLabel(l.model)} · ${l.unitText}${l.price != null ? ' each' : ''}</span></div>
        <div class="cline__qty" role="group" aria-label="Quantity of ${l.name}">
          <button type="button" data-q="-1" aria-label="One less">−</button><output>${l.qty}</output><button type="button" data-q="1" aria-label="One more" ${l.qty >= MAX_QTY ? 'disabled' : ''}>+</button>
        </div>
        <b class="cline__total">${l.lineText}</b>
        <button type="button" class="cline__rm" aria-label="Remove ${l.name}">Remove</button>`;
      li.querySelectorAll('[data-q]').forEach(b => b.onclick = () => setQty(l.id, l.model, l.qty + Number(b.dataset.q)));
      li.querySelector('.cline__rm').onclick = () => setQty(l.id, l.model, 0);
      linesEl.append(li);
    }
    $('#cartSubtotal').textContent = s.count ? peso(s.total) + (s.open ? '+' : '') : '';
    $('#cartTotalBig').textContent = s.totalText;
    $('#cartOpenNote').hidden = !s.open;
    $('#cartSendTotal').textContent = s.totalText;
    if (!s.count && !form.hidden) { form.hidden = true; }
  }
  function renderAll() { renderGrid(); renderBar(); renderCart(); }

  let lastFocus = null;
  function openCart() {
    if (!drawer.hidden) return;
    lastFocus = document.activeElement;
    done.hidden = true; view.hidden = false; status.textContent = ''; status.className = 'form__status';
    renderCart(); drawer.hidden = false; lockScroll(true);
    requestAnimationFrame(() => drawer.classList.add('is-open'));
    $('.cart__x', drawer).focus({ preventScroll: true });
    const s = summary();
    ga('view_cart', { currency: 'PHP', value: s.total, items: gaItems() });
  }
  function closeCart() {
    if (drawer.hidden) return;
    drawer.classList.remove('is-open'); lockScroll(false);
    setTimeout(() => { drawer.hidden = true; }, 260);
    lastFocus?.focus?.({ preventScroll: true });
  }
  drawer.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeCart(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !drawer.hidden) closeCart(); });

  toCheckout.addEventListener('click', () => {
    form.hidden = false; toCheckout.hidden = true;
    const d = form.elements.date; d.min = new Date(Date.now() + 864e5).toISOString().slice(0, 10);
    form.elements.name.focus({ preventScroll: true }); form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    const s = summary();
    track('InitiateCheckout', { content_ids: s.lines.map(l => l.id), content_type: 'product', num_items: s.count, value: s.total, currency: 'PHP' });
    ga('begin_checkout', { currency: 'PHP', value: s.total, items: gaItems() });
  });

  form.addEventListener('input', e => { e.target.removeAttribute?.('aria-invalid'); if (status.classList.contains('is-err')) { status.className = 'form__status'; status.textContent = ''; } });
  /* ---------- send the order request ---------- */
  const orderRef = () => { const d = new Date(), p = n => String(n).padStart(2, '0'); return `WF-${String(d.getFullYear()).slice(2)}${p(d.getMonth() + 1)}${p(d.getDate())}-${Math.floor(1000 + Math.random() * 9000)}`; };
  form.addEventListener('submit', async e => {
    e.preventDefault(); status.className = 'form__status'; status.textContent = '';
    const f = form.elements; let ok = true;
    for (const i of [f.name, f.phone]) { const bad = !i.value.trim(); i.setAttribute('aria-invalid', String(bad)); if (bad) ok = false; }
    if (f.email.value && !/^\S+@\S+\.\S+$/.test(f.email.value)) { f.email.setAttribute('aria-invalid', 'true'); ok = false; } else f.email.removeAttribute('aria-invalid');
    if (!ok) { status.classList.add('is-err'); status.textContent = 'Please fill in your name and mobile number.'; $('[aria-invalid="true"]', form)?.focus(); return; }
    if (f._honey.value) return;
    const s = summary(); if (!s.count) return;
    const ref = orderRef(), name = f.name.value.trim(), phone = f.phone.value.trim(), email = f.email.value.trim();
    const models = [...new Set(s.lines.map(l => modelLabel(l.model)))].join(', ');
    const items = {}; s.lines.forEach((l, i) => { items[`Item ${i + 1}`] = `${l.label} × ${l.qty} = ${l.lineText}${l.qty > 1 && l.price != null ? ` (${l.unitText} each)` : ''}`; });
    const payload = {
      _subject: `Accessory order ${ref}: ${s.totalText} · ${name} (${s.count} item${s.count === 1 ? '' : 's'})`, _template: 'table', _captcha: 'false',
      'Order ref': ref, Name: name, Mobile: phone, Email: email || '-', ...(email ? { _replyto: email } : {}), Tesla: models,
      ...items, 'Estimated total': s.totalText + (s.open ? ' (some prices to be confirmed)' : ''), Installation: 'Free at our Bacolor, Pampanga bay',
      'Preferred install date': f.date.value || '-', Notes: f.notes.value.trim() || '-', 'Came from': sourceText(),
    };
    const btn = $('button[type="submit"]', form); btn.disabled = true; const label = btn.innerHTML; btn.textContent = 'Sending…';
    try {
      const r = await fetch(contact.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(payload) });
      if (!r.ok) throw new Error(String(r.status));
      const j = await r.json().catch(() => ({}));                   // FormSubmit answers 200 with success "false" before the address is activated
      if (String(j.success) === 'false') throw new Error(j.message || 'not sent');
      lead({ name, phone, email, services: 'Tesla accessories order', vehicle: models, value: s.total, ids: s.lines.map(l => l.id), kind: 'order',
        items: s.lines.map(l => ({ name: l.label, price: l.price ?? 0, qty: l.qty })), message: [`Order ${ref}`, f.date.value && `Preferred install date: ${f.date.value}`, f.notes.value.trim()].filter(Boolean).join('\n') });
      ga('generate_lead', { currency: 'PHP', value: s.total, lead_source: 'accessory cart', transaction_id: ref, items: gaItems() });
      $('#cartDoneRef').textContent = ref; $('#cartDoneTotal').textContent = s.totalText;
      // the same order as a Messenger message, so the customer can also send it to our Page in one tap
      const msg = `Hi WrapFinest! I just sent order ${ref} from your website:\n${s.text}\nName: ${name}\nMobile: ${phone}${f.date.value ? `\nPreferred date: ${f.date.value}` : ''}`;
      const link = $('#cartDoneMsg'); link.href = `${contact.messenger}?text=${encodeURIComponent(msg)}`; $('#cartDoneCopied').hidden = true;
      link.onclick = () => { try { navigator.clipboard?.writeText(msg).then(() => { $('#cartDoneCopied').hidden = false; }).catch(() => {}); } catch { /* clipboard unavailable */ } };
      view.hidden = true; done.hidden = false; form.reset(); form.hidden = true;
      clear(); $('.cart__x', drawer).focus({ preventScroll: true });
    } catch {
      status.classList.add('is-err');
      status.innerHTML = `We could not send that just now. Please message us on <a href="${contact.messenger}" target="_blank" rel="noopener"><u>Messenger</u></a> or call <a href="${contact.phoneHref}"><u>${contact.phone}</u></a>.`;
    } finally { btn.disabled = false; btn.innerHTML = label; }
  });

  renderAll();
  return {
    summary,
    add(id, model = 'YL') { if (!find(id, model)) add(id, model, 'link'); },
    remove(id, model) { setQty(id, model, 0); },
    clear,
    open: openCart,
  };
}
