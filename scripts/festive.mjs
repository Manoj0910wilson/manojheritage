// Festive (Christmas and New Year) pieces for the English home page. Switched by content/festive.mjs.
import { shop } from '../content/shop.mjs';
import { href, esc } from './templates.mjs';

const items = [
  { p: shop[0], img: 'cardamom-50g-v2.webp', line: 'Whole pods from Idukki, Kerala' },
  { p: shop[2], img: 'pepper-100g-v2.webp', line: 'Whole peppercorns, sourced from Kerala' },
  { p: shop[1], img: 'tea-250g.webp', line: 'Premium tea powder for daily chai' },
];

export function festiveHome(ctx) {
  const from = (p) => Math.min(...p.grades.flatMap((g) => g.variants).map((v) => v.price)).toLocaleString('en-IN');
  return `
    <section class="fest-home" id="festive" aria-labelledby="fest-title">
      <div class="fest-snow" aria-hidden="true"></div>
      <div class="fest-top">
        <div class="fest-copy">
          <p class="fest-kicker">A little Christmas magic</p>
          <h2 id="fest-title">Shake the globe,<br /><em>smell the spice.</em></h2>
          <p class="fest-lede">Whole green cardamom, black pepper and tea powder from Kerala, to warm your winter nights and your festive table.</p>
          <div class="fest-actions">
            <a class="fest-btn fest-btn-solid" href="${href(ctx, 'products/')}">Shop the range</a>
            <a class="fest-btn fest-btn-line" href="${href(ctx, 'journal/how-to-make-strong-masala-chai-tea-powder-cardamom/')}">Winter chai guide</a>
            <a class="fest-btn fest-btn-line" href="${href(ctx, 'journal/cardamom-in-christmas-baking-plum-cake-cookies/')}">Christmas baking guide</a>
          </div>
        </div>
        <div class="fest-globe-wrap">
          <div class="fest-globe">
            <div class="fest-globe-pic"><img src="${href(ctx, 'assets/packs/cardamom-50g-v2.webp')}" alt="Senvora Spices green cardamom pouch inside a snow globe" width="400" height="400" loading="lazy" decoding="async" /></div>
            <svg class="fest-globe-snow" viewBox="0 0 100 100" aria-hidden="true"><g fill="#fff"><circle cx="18" cy="22" r="1.2"/><circle cx="34" cy="14" r="1"/><circle cx="52" cy="20" r="1.3"/><circle cx="70" cy="12" r="1"/><circle cx="84" cy="26" r="1.2"/><circle cx="12" cy="46" r="1"/><circle cx="90" cy="48" r="1.3"/><circle cx="24" cy="66" r="1.1"/><circle cx="78" cy="70" r="1"/><circle cx="44" cy="30" r=".9"/><circle cx="62" cy="38" r="1"/></g><path d="M14 92l8-20 8 20z M26 94l9-24 9 24z M70 94l8-20 8 20z" fill="#0f5a3a" opacity=".85"/><ellipse cx="50" cy="96" rx="46" ry="6" fill="#fff" opacity=".7"/></svg>
            <span class="fest-globe-shine" aria-hidden="true"></span>
          </div>
          <div class="fest-globe-base" aria-hidden="true"></div>
        </div>
      </div>
      <h3 class="fest-orn-title">Hung with care</h3>
      <div class="fest-orn-row">
        ${items.map(({ p, img, line }, n) => `<a class="fest-orn${n === 1 ? ' fest-orn-low' : ''}" href="${href(ctx, p.link)}"><span class="fest-orn-string" aria-hidden="true"></span><span class="fest-orn-cap" aria-hidden="true"></span><span class="fest-orn-ball"><img src="${href(ctx, 'assets/packs/' + img)}" alt="${esc(p.alt)}" width="230" height="230" loading="lazy" decoding="async" /></span><strong>${esc(p.name)}</strong><span class="fest-orn-line">${line}</span><span class="fest-orn-from">From ₹${from(p)}</span></a>`).join('')}
      </div>
    </section>`;
}

