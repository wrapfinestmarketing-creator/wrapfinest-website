// What we offer and what it costs, used by the film comparison page (compare.html) and by the reply a customer
// gets after a quote request. Prices are the shop's price list (SRP, pesos). Scores are the shop's own 1 to 5
// installer guide, not laboratory figures; they come from how the owner describes each film.

export const peso = n => '₱' + Number(n).toLocaleString('en-PH');

/* ---------------- paint protection film ---------------- */
export const PPF_SIZES = [
  { id: 'sedan', label: 'Sedan' },
  { id: 'suv', label: 'SUV' },
  { id: 'lsuv', label: 'Large SUV' },
];
export const PPF_SCORES = [
  { id: 'gloss', label: 'Gloss', hint: 'How deep and mirror-like the finish looks' },
  { id: 'edges', label: 'Clean corners and edges', hint: 'How well the film stretches around corners without lift lines' },
  { id: 'clear', label: 'Stays clear on white paint', hint: 'Resistance to yellowing where it shows most' },
  { id: 'heat', label: 'Heat and weather defense', hint: 'Hot sun, acid rain, water spots, bird droppings' },
  { id: 'impact', label: 'Impact protection', hint: 'Stone chips and scratches; thicker film absorbs more' },
  { id: 'coat', label: 'Built-in coating layer', hint: 'No separate ceramic coating to buy or maintain', yn: true },
];
// white / dark: 'best' = what we recommend, 'ok' = fine, 'no' = we do not recommend it
export const PPF_FILMS = [
  { id: 'budget', name: 'Budget PPF', short: 'Budget', ours: false, tag: 'Typical low-cost film, for comparison',
    price: null, priceNote: 'Cheaper at the start',
    material: 'Often TPH or PVC, not true TPU', thickness: 'Varies, often thinner', coating: 'Usually none: needs a separate ceramic coating', warranty: 'Short, or none in writing',
    white: 'no', dark: 'no', scores: { gloss: 2, edges: 2, clear: 1, heat: 1, impact: 2, coat: 0 },
    good: ['Lowest price on day one'],
    bad: ['Can turn yellow, crack or peel in a few years of Philippine sun', 'Visible lift lines and edges on corners', 'Needs a separate ceramic coating, so more cost and more upkeep', 'Removal can leave glue on the paint'] },
  { id: 'a75', name: 'F1 Apex 75', short: 'Apex 75', ours: true, tag: 'Real protection at the entry price',
    price: { sedan: 100000, suv: 120000, lsuv: 130000 },
    material: 'Aliphatic TPU', thickness: '7.5 mil (190 µm)', coating: 'Built in', warranty: '8 years',
    white: 'ok', dark: 'ok', scores: { gloss: 3, edges: 3, clear: 4, heat: 3, impact: 3, coat: 5 },
    good: ['Built-in coating layer, so no ceramic coating is needed', 'Same anti-yellowing value as Apex 85, so it is fine on white cars', 'Our lowest price for a full car'],
    bad: ['Thinner than Apex 85', 'Gloss and corner finish are a step below Apex Pro and Apex Ultra'] },
  { id: 'a85', name: 'F1 Apex 85', short: 'Apex 85', ours: true, tag: 'Thicker film, our pick for white cars',
    price: { sedan: 110000, suv: 130000, lsuv: 140000 },
    material: 'Aliphatic TPU', thickness: '8.5 mil (216 µm)', coating: 'Built in', warranty: '10 years',
    white: 'best', dark: 'ok', scores: { gloss: 3, edges: 3, clear: 4, heat: 3, impact: 4, coat: 5 },
    good: ['Thicker 8.5 mil film takes more punishment from stone chips', 'Recommended for white cars', 'Built-in coating layer, less maintenance'],
    bad: ['Gloss and corner finish are a step below Apex Pro and Apex Ultra', '₱10,000 more than Apex 75'] },
  { id: 'pro', name: 'F1 Apex Pro', short: 'Apex Pro', ours: true, tag: 'Sharper finish for black and dark cars',
    price: { sedan: 130000, suv: 140000, lsuv: 150000 },
    material: 'Huntsman TPU', thickness: 'Ask us', coating: 'Built in', warranty: 'Ask us',
    white: 'no', dark: 'best', scores: { gloss: 4, edges: 5, clear: 3, heat: 3, impact: 3, coat: 5 },
    good: ['Better material: Huntsman TPU', 'More flexible on corners, with almost zero lift lines', 'Higher gloss than Apex 75 and 85', 'Perfect for black and darker cars, where every line shows'],
    bad: ['We do not recommend it for white cars', 'Costs more than Apex 75 and 85'] },
  { id: 'ultra', name: 'F1 Apex Ultra PCU', short: 'Apex Ultra', ours: true, tag: 'The best PPF technology today',
    price: { sedan: 140000, suv: 160000, lsuv: 180000 },
    material: 'Aliphatic PCU (polycarbonate polyurethane)', thickness: '7.5 or 8.5 mil', coating: 'Built in', warranty: '12 years',
    white: 'best', dark: 'best', scores: { gloss: 5, edges: 5, clear: 5, heat: 5, impact: 5, coat: 5 },
    good: ['PCU, the newest PPF technology, made for hot weather', 'Best heat resistance and the highest gloss, above 100 gloss units', 'Best defense against acid rain, water spots and the environment', 'F1 PCU is very flexible, so the finish is cleaner than other PCU films', 'Recommended for white cars and dark cars alike', '12-year warranty'],
    bad: ['Highest price'] },
];
export const PPF_NOTE = 'Every F1 Apex film has a built-in coating layer. No separate ceramic coating is needed, and the car is easier to keep clean.';

/* ---------------- glass: Thermoshield X and tint ---------------- */
export const GLASS_SIZES = [
  { id: 'small', label: 'Small car' },
  { id: 'sedan', label: 'Sedan' },
  { id: 'lsedan', label: 'Large sedan / crossover' },
  { id: 'pickup', label: 'Pickup' },
  { id: 'suv', label: 'SUV / MPV' },
  { id: 'lsuv', label: 'Large SUV' },
  { id: 'van', label: 'Van' },
  { id: 'lvan', label: 'Large van' },
  { id: 'tesla', label: 'Tesla' },
];
export const GLASS_PRICES = {                                            // wrap-around = all windows; roof = panoramic roof only
  tx: { small: 32000, sedan: 34000, lsedan: 36000, pickup: 38000, suv: 38000, lsuv: 46000, van: 50000, lvan: 56000, tesla: 65000 },
  nitro: { small: 11000, sedan: 12000, lsedan: 14000, pickup: 14000, suv: 15000, lsuv: 16000, van: 17000, lvan: 19000 },
  roof: { small: 4000, sedan: 5500, lsedan: 6000, pickup: 6000, suv: 6000, lsuv: 6000, van: 6500, lvan: 6500 },
};
export const GLASS_SCORES = [
  { id: 'heat', label: 'Heat rejection', hint: 'How cool the cabin stays. Film outside the glass deflects heat before the glass can absorb it' },
  { id: 'uv', label: 'UV protection', hint: 'Protects skin and the interior from fading' },
  { id: 'chips', label: 'Stone-chip protection', hint: 'Shields the glass itself from road debris' },
  { id: 'theft', label: 'Break-in resistance', hint: 'Holds the glass together when it is hit' },
  { id: 'quiet', label: 'Quieter cabin', hint: 'Damps noise coming through the glass' },
  { id: 'shades', label: 'Choice of shades', hint: 'From very dark to almost clear' },
];
export const GLASS_FILMS = [
  { id: 'plain', name: 'Ordinary tint', short: 'Ordinary tint', ours: false, tag: 'Typical dyed film, for comparison',
    where: 'Inside the glass', thickness: 'Thin', install: 'With a heat gun', heatNum: 'Low, and it fades', uvNum: 'Varies', roof: 'Not recommended', warranty: 'Short',
    scores: { heat: 2, uv: 3, chips: 0, theft: 1, quiet: 1, shades: 4 },
    good: ['Cheapest way to darken the windows'],
    bad: ['Blocks glare more than heat, so the cabin still gets hot', 'Color can fade or turn purple', 'No protection for the glass'] },
  { id: 'nitro', name: 'F1 Nitro nano ceramic tint', short: 'Nitro tint', ours: true, tag: 'Strong heat rejection, best value',
    where: 'Inside the glass', thickness: '9-layer nano ceramic film', install: 'With a heat gun', heatNum: 'Up to 99% infrared', uvNum: '99%', roof: 'Roof-only price available', warranty: '10 years',
    scores: { heat: 4, uv: 5, chips: 0, theft: 1, quiet: 1, shades: 5 },
    good: ['Up to 99% infrared heat rejection', 'Widest choice of shades, from 5% super dark to 70% clear blue', 'Zero signal loss, RFID friendly', '10-year warranty', 'About a third of the price of Thermoshield X'],
    bad: ['Stops heat only after it has entered the glass, so the glass itself still warms up', 'Does not protect the glass from stone chips or break-ins', 'Installed with heat. For Tesla and other EV glass roofs we recommend the cold install of Thermoshield X'] },
  { id: 'tx', name: 'F1 Thermoshield X', short: 'Thermoshield X', ours: true, tag: 'Tint and glass armor in one film',
    where: 'Outside the glass', thickness: '5 mil (127 µm)', install: 'Cold, water-based. No heat gun', heatNum: 'Up to 98% infrared, deflected before the glass', uvNum: '99.9%', roof: 'Our pick: no heat on the glass', warranty: '2 years windshield, 6 years other glass',
    scores: { heat: 5, uv: 5, chips: 5, theft: 5, quiet: 4, shades: 3 },
    good: ['Our best heat rejection: sits outside the glass and deflects heat before it enters', 'Thick 5 mil film takes the hit from stones and road debris', 'Holds shattered glass together against smash-and-grab', 'Cold install with no heat gun: safe for panoramic roofs on Tesla and BYD', 'Up to 98% infrared and 99.9% UV rejection, zero signal loss'],
    bad: ['Costs about three times as much as Nitro tint', 'Three shades only: 20, 35 and 70', 'Shorter warranty, because the film faces the road: 2 years on the windshield'] },
];

/* ---------------- Tesla: PPF plus full Thermoshield X ---------------- */
export const TESLA_BUNDLES = [
  { film: 'a75', name: 'F1 Apex 75 + full Thermoshield X', price: 150000 },
  { film: 'a85', name: 'F1 Apex 85 + full Thermoshield X', price: 160000 },
  { film: 'pro', name: 'F1 Apex Pro + full Thermoshield X', price: 170000 },
  { film: 'ultra', name: 'F1 Apex Ultra PCU + full Thermoshield X', price: 200000 },
];

/* ---------------- the reply after a quote request ---------------- */
const wants = (services, re) => re.test(services);
/** Which option groups fit the services a customer ticked. */
export function replyGroups(services = '', vehicle = '') {
  const tesla = /tesla|model\s*[3yxs]\b|cybertruck/i.test(vehicle);
  const ppf = wants(services, /Paint protection film/i), glass = wants(services, /Thermoshield|tint/i);
  return { ppf, glass, tesla, bundle: tesla && ppf && wants(services, /Thermoshield/i) };
}
const ppfLine = f => `${f.name}: ${f.tag[0].toLowerCase() + f.tag.slice(1)}. ${peso(f.price.sedan)} sedan, ${peso(f.price.suv)} SUV, ${peso(f.price.lsuv)} large SUV.`;
/** The same options as plain text, for the email auto-reply and the Messenger message. */
export function replyText({ name = '', services = '', vehicle = '', link = 'https://wrapfinest.com/compare' }) {
  const g = replyGroups(services, vehicle), out = [];
  out.push(`Hi ${name.trim().split(/\s+/)[0] || 'there'}, thank you for your request${vehicle ? ` for your ${vehicle}` : ''}. We reply during shop hours, 9AM to 6PM. Here are your options while you wait.`);
  if (g.ppf) {
    out.push('', 'PAINT PROTECTION FILM (full car)', ...PPF_FILMS.filter(f => f.ours).map(f => '- ' + ppfLine(f)),
      'White car: we recommend Apex 85 or Apex Ultra PCU (Apex 75 is fine too). Black or dark car: Apex Pro or Apex Ultra PCU.', PPF_NOTE);
  }
  if (g.glass) {
    out.push('', 'GLASS: THERMOSHIELD X OR NITRO TINT',
      `- F1 Thermoshield X: outside the glass, our best heat rejection because heat is deflected before the glass, and it protects the glass from stone chips and break-ins. Wrap-around from ${peso(GLASS_PRICES.tx.small)} (small car) to ${peso(GLASS_PRICES.tx.lvan)} (large van)${g.tesla ? `; Tesla ${peso(GLASS_PRICES.tx.tesla)}` : ''}.`,
      `- F1 Nitro nano ceramic tint: inside the glass, strong heat rejection at a lower price, no glass protection. Wrap-around from ${peso(GLASS_PRICES.nitro.small)} to ${peso(GLASS_PRICES.nitro.lvan)}; panoramic roof only from ${peso(GLASS_PRICES.roof.small)}.`);
  }
  if (g.bundle) out.push('', 'TESLA: PPF PLUS FULL THERMOSHIELD X', ...TESLA_BUNDLES.map(b => `- ${b.name}: ${peso(b.price)}`));
  if (g.ppf || g.glass) out.push('', `See the films side by side: ${link}`);
  out.push('', 'Final price is confirmed once we see the car.', 'WrapFinest Pampanga · 0998 564 0802 · m.me/wrapfinestpampanga');
  return out.join('\n');
}
