// What an ad visitor sees on a phone when the ad opens a section. Usage: node tools/adland.cjs <outDir>
const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2];
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const id of ['ppf', 'tint', 'thermo', 'pricing']) {
    const p = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(`http://127.0.0.1:5173/?still&utm_source=facebook#${id}`);
    await p.waitForFunction(() => document.body.classList.contains('is-ready'), null, { timeout: 180000 });
    await p.waitForTimeout(2500);
    const link = p.locator(`#${id} .pricelink, #${id} .cta-row .btn`).first();
    const box = await link.boundingBox();
    console.log(id, '| price link visible on first screen:', !!box && box.y > 0 && box.y + box.height < 844, box && Math.round(box.y), '| overflow', await p.evaluate(() => document.documentElement.scrollWidth - innerWidth), errs.length ? errs : '');
    await p.screenshot({ path: `${out}/land-${id}.png` });
    if (id === 'thermo') { await link.click(); await p.waitForSelector('#teslaBundles article'); await p.waitForTimeout(500); console.log('  tap goes to:', p.url(), '| glass top:', await p.evaluate(() => Math.round(document.querySelector('#glass').getBoundingClientRect().top))); }
    if (id === 'pricing') { await p.click('#menuBtn'); await p.waitForTimeout(500); await p.screenshot({ path: `${out}/land-menu.png` }); }
    await p.close();
  }
  await b.close();
})();
