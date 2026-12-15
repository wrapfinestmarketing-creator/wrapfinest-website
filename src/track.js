// Ad tracking: the Meta Pixel in the browser, the ad source of each visitor, and the lead sent to Meta from the
// server as well (Conversions API, functions/api/lead.js on Cloudflare Pages), so leads still count when the browser
// blocks the pixel. Turned off with ?notrack (tests) and on localhost.

export const PIXEL_ID = '40239716079008640';                        // "WrapFinest Website (Business)", business wrapfinestph, ad account 1579282513342630
const SRC_KEY = 'wf-src-v1', SRC_DAYS = 30;
const params = new URLSearchParams(location.search);
const hashParams = new URLSearchParams(location.hash.includes('?') ? location.hash.split('?').slice(1).join('?') : '');   // tags that ended up after the #section
const local = /^(localhost|127\.|0\.0\.0\.0)/.test(location.hostname);
const off = params.has('notrack') || (local && !params.has('track'));

/* ---------- Meta Pixel ---------- */
if (!off) {
  /* eslint-disable */
  !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s); }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
  /* eslint-enable */
  window.fbq('init', PIXEL_ID);
  window.fbq('track', 'PageView');
}
const fbq = (...a) => { if (!off && window.fbq) window.fbq(...a); };
export const newEventId = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));

/** A standard Meta event (ViewContent, Contact, CustomizeProduct, AddToCart, Lead, ...). */
export function track(name, data = {}, eventID) { fbq('track', name, data, eventID ? { eventID } : undefined); }

/* ---------- website analytics (switched on by filling in the ids) ---------- */
// Google Analytics 4: which products are viewed, added to the cart and ordered, and from which ad (Reports > Monetization).
// Microsoft Clarity: heatmaps of where people tap and how far they scroll, and anonymous session replays.
// Both are free. Leave an id empty to keep that tool off.
export const GA4_ID = '';                                              // e.g. 'G-XXXXXXXXXX' (Google Analytics > Admin > Data streams)
export const CLARITY_ID = '';                                          // e.g. 'abcdefghij' (clarity.microsoft.com > Settings > Setup)
if (!off && GA4_ID) {
  const sc = document.createElement('script'); sc.async = true; sc.src = `https://www.googletagmanager.com/gtag/js?id=${GA4_ID}`; document.head.append(sc);
  window.dataLayer = window.dataLayer || []; window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date()); window.gtag('config', GA4_ID);
}
if (!off && CLARITY_ID) {
  /* eslint-disable */
  (function (c, l, a, r, i, t, y) { c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); }; t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i; y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y); })(window, document, 'clarity', 'script', CLARITY_ID);
  /* eslint-enable */
}
/** A Google Analytics event (view_item, add_to_cart, begin_checkout, generate_lead, ...). Does nothing while GA4 is off. */
export function ga(name, params = {}) { if (!off && window.gtag) window.gtag('event', name, params); }

/* ---------- where the visitor came from ---------- */
// The first ad or link that brought someone in the last 30 days is kept, and the latest one too.
function readSource() { try { const s = JSON.parse(localStorage.getItem(SRC_KEY) || 'null'); return s && Date.now() - s.first.t < SRC_DAYS * 864e5 ? s : null; } catch { return null; } }
function captureSource() {
  const keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'gclid', 'ttclid', 'via'];
  const hit = {}; for (const k of keys) { const v = params.get(k) || hashParams.get(k); if (v) hit[k] = v.slice(0, 200); }
  let ref = ''; try { ref = document.referrer && new URL(document.referrer).hostname !== location.hostname && !/github\.io$/.test(new URL(document.referrer).hostname) ? new URL(document.referrer).hostname : ''; } catch { /* no referrer */ }
  const now = { ...hit, ref, page: location.pathname + location.search.slice(0, 200), t: Date.now() };
  const s = readSource();
  const fresh = Object.keys(hit).length > 0 || !!ref;
  const next = s ? { first: s.first, last: fresh ? now : s.last } : { first: now, last: now };
  try { localStorage.setItem(SRC_KEY, JSON.stringify(next)); } catch { /* storage unavailable */ }
  return next;
}
const source = captureSource();
const describe = v => {
  if (!v) return '-';
  const via = v.utm_source ? `${v.utm_source}${v.utm_medium ? ' / ' + v.utm_medium : ''}` : v.fbclid ? 'Facebook/Instagram ad' : v.gclid ? 'Google ad' : v.ttclid ? 'TikTok ad' : v.ref ? v.ref : v.via ? 'old link' : 'direct visit';
  const bits = [via, v.utm_campaign && `campaign: ${v.utm_campaign}`, v.utm_content && `ad: ${v.utm_content}`, v.utm_term && `term: ${v.utm_term}`, v.via === 'old-link' && (v.utm_source || v.fbclid || v.gclid || v.ttclid || v.ref) && 'via old github.io link', `on ${new Date(v.t).toLocaleDateString('en-PH', { month: 'short', day: 'numeric' })}`];
  return bits.filter(Boolean).join(' · ');
};
/** Readable ad source for the quote email: the first and (when different) the latest. */
export function sourceText() {
  const s = readSource() || source; const a = describe(s.first), b = describe(s.last);
  return a === b ? a : `${a} (first) · ${b} (latest)`;
}

/* ---------- once-per-visit helpers ---------- */
const seen = new Set();
/** ViewContent the first time a section of the site is reached. */
export function sectionView(name) { if (!name || seen.has(name)) return; seen.add(name); track('ViewContent', { content_name: name, content_category: 'Website section' }); }

/**
 * Messenger link with a tag saying this chat began on the website and which ad or link brought the visitor here
 * ("web.<source>.<campaign>"). Messenger hands the tag to the shop's app with the first message.
 */
export function messengerUrl(url) {
  try {
    const u = new URL(url, location.href); if (!/(^|\.)m\.me$/.test(u.hostname) || u.searchParams.has('ref')) return url;
    const v = (readSource() || source).last || {};
    const src = v.utm_source || (v.fbclid ? 'fb-ad' : v.gclid ? 'google-ad' : v.ttclid ? 'tiktok-ad' : v.ref ? v.ref.replace(/^www\./, '').split('.')[0] : 'direct');
    const safe = t => String(t || '').replace(/[^A-Za-z0-9_-]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
    // 4th part: the Facebook ad-click id, so a sale closed in this chat can be reported back to Meta against the ad
    const click = /^[A-Za-z0-9_-]{8,180}$/.test(v.fbclid || '') ? v.fbclid : '';
    const parts = ['web', safe(src) || 'direct', safe(v.utm_campaign) || (click ? '-' : ''), click];
    u.searchParams.set('ref', parts.filter((x, i) => i < 2 || x).join('.'));
    return u.toString();
  } catch { return url; }
}

// any tap on a phone number, Messenger or email link is a Contact
document.addEventListener('click', e => {
  const a = e.target.closest?.('a[href]'); if (!a) return;
  const h = a.getAttribute('href');
  if (h.includes('m.me/')) a.setAttribute('href', messengerUrl(h));  // tag the chat as started from the website (and from which ad)
  const kind = h.startsWith('tel:') ? 'Phone' : h.includes('m.me/') ? 'Messenger' : h.startsWith('mailto:') ? 'Email' : h.includes('maps.app.goo.gl') || h.includes('google.com/maps') ? 'Directions' : '';
  if (kind) track(kind === 'Directions' ? 'FindLocation' : 'Contact', { content_name: kind });
}, { capture: true });

/* ---------- lead ---------- */
/** The ad tags of the latest visit, for the shop's CRM. */
const utmOf = v => v ? { source: v.utm_source, medium: v.utm_medium, campaign: v.utm_campaign, content: v.utm_content, term: v.utm_term, fbclid: v.fbclid } : undefined;
const cookie = k => document.cookie.split('; ').find(c => c.startsWith(k + '='))?.split('=')[1];
/**
 * A quote request: Lead in the browser and, on Cloudflare Pages, the same Lead sent from the server with the
 * contact details (hashed there) so Meta can match it to the person who saw the ad. Both carry one event id,
 * so Meta counts it once.
 */
export function lead({ name, phone, email, services, vehicle, value, ids, message, items, kind }) {
  if (off) return;
  const eventID = newEventId();
  // value and currency only together: Meta flags a currency without a value as broken price data
  track('Lead', { content_name: services, content_category: vehicle, ...(value > 0 ? { value, currency: 'PHP' } : {}), ...(ids?.length ? { content_ids: ids, content_type: 'product' } : {}) }, eventID);
  if (/github\.io$/.test(location.hostname)) return;                // the server half runs on Cloudflare Pages only
  const body = { event_id: eventID, event_source_url: location.href.split('#')[0], fbp: cookie('_fbp'), fbc: cookie('_fbc') || ((readSource() || source).last.fbclid ? `fb.1.${Date.now()}.${(readSource() || source).last.fbclid}` : undefined),
    name, phone, email, services, vehicle, value, ids, message, items, kind, utm: utmOf((readSource() || source).last) };
  try { fetch('/api/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), keepalive: true }).catch(() => {}); } catch { /* best effort */ }
}
