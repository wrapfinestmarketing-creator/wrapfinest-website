// Pixel events on the comparison page (the pixel script is blocked, so events stay in the queue).
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const page = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.route('https://connect.facebook.net/**', r => r.abort());
  await page.goto('http://127.0.0.1:5173/compare?track&utm_source=facebook&film=a85#glass');
  await page.waitForSelector('#teslaBundles article'); await page.waitForTimeout(600);
  console.log('opened at #glass, scrollY:', await page.evaluate(() => Math.round(scrollY)), '| glass top:', await page.evaluate(() => Math.round(document.querySelector('#glass').getBoundingClientRect().top)));
  console.log('film from link selected:', await page.getAttribute('#ppfFilms [data-id="a85"]', 'aria-selected'));
  await page.click('#glassFilms [data-id="nitro"]'); await page.click('#glassSizes [data-id="lsuv"]');
  console.log('nitro large SUV price:', await page.innerText('#glassDetail .cdetail__price'));
  await page.click('#ppfPaints [data-id="dark"]'); console.log('dark paint moves selection to:', await page.innerText('#ppfDetail h3'));
  console.log('messenger:', decodeURIComponent(await page.getAttribute('#ppfDetail .btn--primary', 'href')));
  console.log('quote link:', await page.getAttribute('#ppfDetail .btn--ghost', 'href'));
  const q = await page.evaluate(() => (window.fbq?.queue || []).map(a => [...a].map(x => (typeof x === 'object' ? JSON.stringify(x) : x)).join(' | ')));
  console.log('pixel calls:\n  ' + q.join('\n  ')); console.log('errors', errs.length ? errs : 'none'); await b.close();
})();
