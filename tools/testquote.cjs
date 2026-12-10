// Sends one real test quote from the live site ("TEST" in the name). Meta pixel script is blocked so nothing reaches Meta.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await (await b.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
  await p.route(/connect\.facebook\.net|facebook\.com\/tr|googletagmanager|clarity\.ms/, r => r.abort());
  const seen = []; p.on('response', r => { if (/api\/lead|formsubmit/.test(r.url())) seen.push(`${r.status()} ${r.url()}`); });
  await p.goto('https://wrapfinest.com/?utm_source=test&utm_medium=check&utm_campaign=app-forwarding', { waitUntil: 'networkidle' });
  const f = p.locator('form').filter({ has: p.locator('input[name="vehicle"]') });
  await f.locator('input[name="name"]').fill('TEST Website Forwarding');
  await f.locator('input[name="phone"]').fill('09990000000');
  await f.locator('input[name="vehicle"]').fill('TEST car (ignore)');
  await f.locator('textarea[name="message"]').fill('TEST quote from wrapfinest.com to check the app inbox. Please ignore.');
  await f.locator('input[name="services"]').first().check({ force: true }).catch(() => {});
  await f.locator('button[type="submit"]').click();
  await p.waitForSelector('#quoteReply:not([hidden])', { timeout: 20000 });
  await p.waitForTimeout(3000);
  console.log(seen.join('\n')); console.log('reply shown:', await p.locator('#quoteReply').isVisible());
  await b.close();
})().catch(e => { console.error(e.message); process.exit(1); });
