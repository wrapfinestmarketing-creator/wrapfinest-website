// Checks the reply shown after a quote request (FormSubmit is stubbed, nothing is sent).
// Usage: node tools/replycheck.cjs <outDir> [width]
const { chromium } = require('playwright');
(async () => {
  const [out, w = 390] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await b.newPage({ viewport: { width: +w, height: 844 } }); const errs = []; page.on('pageerror', e => errs.push(e.message));
  let body = null;
  await page.route('https://formsubmit.co/**', r => { body = JSON.parse(r.request().postData()); r.fulfill({ status: 200, contentType: 'application/json', body: '{"success":"true"}' }); });
  await page.goto('http://127.0.0.1:5173/?nolenis&still&svc=Thermoshield%20X#quote');
  await page.waitForFunction(() => document.body.classList.contains('is-ready'), null, { timeout: 180000 });
  await page.waitForTimeout(1200);
  console.log('svc link ticked Thermoshield X:', await page.isChecked('#quoteForm input[value="Thermoshield X"]'));
  await page.fill('#quoteForm [name=name]', 'Juan Dela Cruz'); await page.fill('#quoteForm [name=phone]', '0917 123 4567'); await page.fill('#quoteForm [name=email]', 'juan@example.com');
  await page.fill('#quoteForm [name=vehicle]', 'Tesla Model Y 2025'); await page.evaluate(() => { document.querySelector('#quoteForm input[value="Paint protection film"]').checked = true; });
  await page.evaluate(() => document.querySelector('#quoteForm button[type=submit]').click()); await page.waitForTimeout(1200);
  console.log('form hidden:', await page.evaluate(() => document.querySelector('#quoteForm').hidden), '| reply shown:', await page.isVisible('#quoteReply'));
  console.log('reply top in viewport px:', await page.evaluate(() => Math.round(document.querySelector('#quoteReply').getBoundingClientRect().top)));
  console.log('overflow px:', await page.evaluate(() => document.documentElement.scrollWidth - innerWidth));
  console.log('email fields sent:', Object.keys(body).join(', '));
  console.log('--- auto-reply email text ---\n' + body._autoresponse + '\n---');
  console.log('messenger link:', decodeURIComponent(await page.getAttribute('#quoteReply .btn--primary', 'href')));
  await page.locator('#quoteReply').screenshot({ path: `${out}/reply-${w}.png` });
  await page.click('#replyAgain'); console.log('after "Send another request": form visible', await page.isVisible('#quoteForm'), '| reply hidden', !(await page.isVisible('#quoteReply')));
  // a request without email and with a service that has no options
  await page.fill('#quoteForm [name=name]', 'Ana'); await page.fill('#quoteForm [name=phone]', '0917'); await page.fill('#quoteForm [name=vehicle]', 'Vios');
  await page.evaluate(() => { document.querySelector('#quoteForm input[value="Ceramic coating"]').checked = true; });
  await page.evaluate(() => document.querySelector('#quoteForm button[type=submit]').click()); await page.waitForTimeout(800);
  console.log('no email: _autoresponse sent?', '_autoresponse' in body, '| reply:', (await page.innerText('#quoteReply')).replace(/\n+/g, ' / ').slice(0, 200));
  console.log('errors', errs.length ? errs : 'none'); await b.close();
})();
