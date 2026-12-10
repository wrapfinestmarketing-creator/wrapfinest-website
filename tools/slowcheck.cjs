// Slow FormSubmit and slow frames. FormSubmit is stubbed (nothing is sent). Usage: node tools/slowcheck.cjs <outDir>
const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2];
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  // 1. quote form while FormSubmit takes 12 s (ok) and 8 s (fails)
  for (const mode of ['ok', 'fail']) {
    const page = await b.newPage({ viewport: { width: 390, height: 844 } }); const errs = []; page.on('pageerror', e => errs.push(e.message));
    await page.route('https://formsubmit.co/**', async r => { await new Promise(x => setTimeout(x, mode === 'ok' ? 12000 : 8000)); r.fulfill(mode === 'ok' ? { status: 200, contentType: 'application/json', body: '{"success":"true"}' } : { status: 500, body: 'no' }); });
    await page.goto('http://127.0.0.1:5173/?nolenis&still#quote');
    await page.waitForFunction(() => document.body.classList.contains('is-ready'), null, { timeout: 180000 }); await page.waitForTimeout(800);
    await page.fill('#quoteForm [name=name]', 'Juan'); await page.fill('#quoteForm [name=phone]', '0917'); await page.fill('#quoteForm [name=vehicle]', 'Vios');
    await page.evaluate(() => { document.querySelector('#quoteForm input[value="Paint protection film"]').checked = true; });
    const t0 = Date.now(); await page.evaluate(() => document.querySelector('#quoteForm button[type=submit]').click());
    await page.waitForSelector('#quoteReply:not([hidden])', { timeout: 30000 }); console.log(mode, '| confirmation after', Date.now() - t0, 'ms');
    await page.waitForTimeout(mode === 'ok' ? 9000 : 6000);
    console.log(mode, '| late failure notice:', await page.locator('#quoteReply .form__status.is-err').count(), '| errors', errs.length ? errs : 'none');
    await page.close();
  }
  // 2. deep link #tint with every frame delayed 120 ms
  for (const id of ['tint', 'armor']) {
    const page = await b.newPage({ viewport: { width: 1280, height: 800 } }); const errs = []; page.on('pageerror', e => errs.push(e.message));
    await page.route(/film\/.*\.webp/, async r => { await new Promise(x => setTimeout(x, 120)); r.continue(); });
    const t0 = Date.now(); await page.goto(`http://127.0.0.1:5173/?nolenis#${id}`);
    await page.waitForFunction(() => document.body.classList.contains('is-ready'), null, { timeout: 180000 }); const tReady = Date.now() - t0;
    await page.waitForTimeout(300);
    const lit = await page.evaluate(() => { const c = document.querySelector('#film'), x = c.getContext('2d'); const d = x.getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4 * 97) if (d[i] + d[i + 1] + d[i + 2] > 90) n++; return n / (d.length / 4 / 97); });
    console.log(id, '| page ready after', tReady, 'ms | canvas lit share', lit.toFixed(2), '| errors', errs.length ? errs : 'none');
    await page.screenshot({ path: `${out}/deep-${id}.png` }); await page.close();
  }
  await b.close();
})();
