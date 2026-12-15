// Cloudflare Pages Function: POST /api/lead
// Sends a quote request to Meta as a server-side Lead (Conversions API), next to the browser pixel's Lead with the
// same event id, so Meta counts it once but still sees it when the browser blocked the pixel.
// Needs the secret META_CAPI_TOKEN (Cloudflare Pages > Settings > Variables and Secrets). Optional: META_TEST_CODE,
// the code from Events Manager > Test events, while testing.
// Also forwards every quote or order to the shop's app (CRM) when both WF_APP_URL (the app's /api/inbound address) and
// WF_APP_KEY (made in the app under Integrations > Connections > Website) are set; with either missing it does nothing.
const PIXEL_ID = '40239716079008640';
const GRAPH = 'https://graph.facebook.com/v21.0';

const enc = new TextEncoder();
async function sha256(v) {
  if (!v) return undefined;
  const buf = await crypto.subtle.digest('SHA-256', enc.encode(v));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
}
const clean = (v, n = 200) => (typeof v === 'string' ? v.trim().slice(0, n) : '');
function phPhone(p) {                                              // 0998 564 0802 -> 639985640802
  let d = clean(p, 40).replace(/\D/g, '');
  if (d.startsWith('0')) d = '63' + d.slice(1);
  else if (d.length === 10 && d.startsWith('9')) d = '63' + d;
  return d.length >= 10 ? d : '';
}

const num = v => (Number(v) > 0 ? Math.round(Number(v)) : undefined);
/** Sends the lead to the shop's app. Never throws: the visitor and the Meta event must not depend on it. */
async function forwardToApp(b, env, request) {
  try {
    const kind = b.kind === 'order' ? 'order' : 'quote';
    const items = Array.isArray(b.items) ? b.items.slice(0, 50).map(i => ({ name: clean(i?.name, 160), price: num(i?.price) ?? 0, qty: Math.max(1, Math.min(99, Number(i?.qty) || 1)) })) : undefined;
    const u = b.utm && typeof b.utm === 'object' ? b.utm : {};
    const body = {
      type: 'website_lead', id: clean(b.event_id, 80) || crypto.randomUUID(), kind,
      name: clean(b.name, 120), phone: clean(b.phone, 40), email: clean(b.email, 200), vehicle: clean(b.vehicle, 200),
      services: clean(b.services, 300), value: num(b.value), message: clean(b.message, 2000),
      ...(items?.length ? { items } : {}), page: clean(b.event_source_url, 500),
      // ad-click details, so the app can report the closed sale back to Meta (Conversions API) and Meta can match it to the ad
      attrib: { fbp: clean(b.fbp, 200), fbc: clean(b.fbc, 400), ip: clean(request?.headers.get('CF-Connecting-IP') || '', 64), ua: clean(request?.headers.get('User-Agent') || '', 400) },
      utm: { source: clean(u.source, 100), medium: clean(u.medium, 100), campaign: clean(u.campaign, 200), content: clean(u.content, 200), term: clean(u.term, 200), fbclid: clean(u.fbclid, 300) },
    };
    const r = await fetch(env.WF_APP_URL, { method: 'POST', headers: { Authorization: `Bearer ${env.WF_APP_KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    // shows in Cloudflare Pages > Functions > Real-time logs (no personal data, only the status)
    console.log(`app forward ${r.status}${r.ok ? '' : ' ' + (await r.text().catch(() => '')).slice(0, 200)} id=${body.id}`);
  } catch (e) { console.log(`app forward failed: ${String(e).slice(0, 200)}`); /* the quote email is the backup */ }
}

export async function onRequestPost({ request, env, waitUntil }) {
  const forward = !!(env.WF_APP_URL && env.WF_APP_KEY), meta = !!env.META_CAPI_TOKEN;
  if (!forward && !meta) return new Response(null, { status: 204 });      // nothing set up yet: the browser pixel still counts the lead
  let b; try { b = await request.json(); } catch { return new Response('bad request', { status: 400 }); }
  const origin = request.headers.get('Origin') || '';
  if (origin && new URL(origin).host !== new URL(request.url).host) return new Response('forbidden', { status: 403 });
  if (forward) { const p = forwardToApp(b, env, request); if (waitUntil) waitUntil(p); else await p; }
  // test requests ("TEST" in the name) go to the app only, so they never reach Meta's data
  if (!meta || /^\s*test\b/i.test(clean(b.name, 120))) return new Response(null, { status: 204 });

  const parts = clean(b.name, 120).toLowerCase().split(/\s+/).filter(Boolean);
  const user_data = {
    client_ip_address: request.headers.get('CF-Connecting-IP') || undefined,
    client_user_agent: request.headers.get('User-Agent') || undefined,
    fbp: clean(b.fbp) || undefined,
    fbc: clean(b.fbc) || undefined,
    em: await sha256(clean(b.email, 200).toLowerCase()),
    ph: await sha256(phPhone(b.phone)),
    fn: await sha256(parts[0]),
    ln: await sha256(parts.length > 1 ? parts[parts.length - 1] : ''),
    country: await sha256('ph'),
  };
  for (const k of Object.keys(user_data)) if (!user_data[k]) delete user_data[k];
  const event = {
    event_name: 'Lead',
    event_time: Math.floor(Date.now() / 1000),
    event_id: clean(b.event_id, 80) || undefined,
    action_source: 'website',
    event_source_url: clean(b.event_source_url, 500) || undefined,
    user_data,
    custom_data: {
      content_name: clean(b.services), content_category: clean(b.vehicle),
      ...(Number(b.value) > 0 ? { value: Math.round(Number(b.value)), currency: 'PHP' } : {}),
      ...(Array.isArray(b.ids) && b.ids.length ? { content_ids: b.ids.slice(0, 50).map(x => clean(String(x), 60)), content_type: 'product' } : {}),
    },
  };
  const payload = { data: [event], ...(env.META_TEST_CODE ? { test_event_code: env.META_TEST_CODE } : {}) };
  const r = await fetch(`${GRAPH}/${PIXEL_ID}/events?access_token=${encodeURIComponent(env.META_CAPI_TOKEN)}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
  });
  return new Response(r.ok ? 'ok' : 'meta error', { status: r.ok ? 200 : 502 });
}
export const onRequest = () => new Response('method not allowed', { status: 405 });
