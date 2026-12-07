// Screenshots of the film comparison page. Usage: node tools/cmpshot.cjs <outDir> [width] [query]
const { chromium } = require('playwright');
(async () => {
  const [out, w = 390, q = '', scale = 1] = process.argv.slice(2);
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: +w, height: 900 }, deviceScaleFactor: +scale });
  p.on('console', m => { if (m.type() === 'error') console.log('ERROR', m.text().slice(0, 300)); });
  p.on('pageerror', e => console.log('PAGEERR', e.message));
  await p.goto('http://127.0.0.1:5173/compare.html' + q);
  await p.waitForSelector('#teslaBundles article');
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(500);
  const over = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  console.log('width', w, 'horizontal overflow px:', over);
  for (const id of ['ppf', 'glass', 'tesla']) await p.locator('#' + id).screenshot({ path: `${out}/${id}-${w}.png` });
  await p.screenshot({ path: `${out}/top-${w}.png` });
  await b.close();
})();
