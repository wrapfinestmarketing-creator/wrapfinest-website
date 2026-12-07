// Renders the comparison as two pictures to send on Messenger. Usage: node tools/sharecards.cjs <outDir>
const { chromium } = require('playwright');
(async () => {
  const out = process.argv[2];
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1080, height: 1200 }, deviceScaleFactor: 2 });
  await p.goto('http://127.0.0.1:5173/compare');
  await p.waitForSelector('#teslaBundles article'); await p.evaluate(() => document.fonts.ready);
  await p.evaluate(() => {
    const kill = s => document.querySelectorAll(s).forEach(e => e.remove());
    kill('.cnav, .cpick, #ppfFilms, #ppfDetail, #ppfTable, #glassFilms, #glassDetail, #glassPrices, #glassTable');
    document.querySelectorAll('.csub').forEach(h => { if (h.textContent === 'Side by side') h.remove(); });
    const note = { ppf: 'F1 Apex Ultra PCU is in orange. Scores are WrapFinest\'s installer guide from 1 to 5, not laboratory figures.', glass: 'Thermoshield X is in orange. Scores are WrapFinest\'s installer guide from 0 to 5, not laboratory figures.' };
    for (const id of ['ppf', 'glass']) {
      const sec = document.getElementById(id), wrap = sec.querySelector('.wrap');
      sec.style.padding = '44px 0 40px'; sec.style.borderTop = '0';
      sec.querySelector('.cbench').previousElementSibling.textContent = note[id];
      sec.querySelectorAll('.is-selrow, .is-sel').forEach(e => { if (e.closest('.ctable')) e.classList.remove('is-selrow', 'is-sel'); });
      const head = document.createElement('div');
      head.style.cssText = 'display:flex;justify-content:space-between;align-items:center;margin-bottom:30px;padding-bottom:18px;border-bottom:1px solid rgba(242,242,240,.1)';
      head.innerHTML = '<span style="display:flex;gap:12px;align-items:center"><img src="./brand/mark.svg" style="height:26px"><img src="./brand/wordmark.svg" style="height:15px"></span><span class="mono" style="color:#8a8f98">wrapfinest.com/compare · 0998 564 0802</span>';
      wrap.prepend(head);
    }
  });
  await p.waitForTimeout(400);
  await p.locator('#ppf').screenshot({ path: `${out}/wrapfinest-ppf-comparison.png` });
  await p.locator('#glass').screenshot({ path: `${out}/wrapfinest-thermoshield-vs-tint.png` });
  await b.close();
})();
