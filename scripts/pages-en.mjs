import { marketsAr } from '../content/markets-ar.mjs';
import { guidePage } from '../content/guide.mjs';
import { indiaPages, cityPages } from '../content/india.mjs';
import { shop, priceUpdated } from '../content/shop.mjs';

// When the latest auction is older than the update date (no new session published), say so instead of implying a fresh auction.
const priceBasis = auctionLabel === updatedLabel ? `Updated ${priceUpdated}, following the daily Spices Board of India cardamom auction.` : `Checked ${priceUpdated}. Based on the latest Spices Board of India cardamom auction (${auctionLabel}).`;
import { festiveOn } from '../content/festive.mjs';
import { festiveHome } from './festive.mjs';
import { grades, retailPerKg, wholesalePerKg, settings, updatedLabel, auctionLabel, auctionHistory } from '../content/pricing.mjs';
import {
  site, articles, markets, href, inline, plainText, esc, pageHero, ctaBand, faqList, stepsList, specTable,
  articleBody, enquiryForm, contactDetails, breadcrumbs, organizationLd, websiteLd, breadcrumbLd, faqLd,
  waHello, whatsappLink, tel, absUrl,
} from './templates.mjs';


/* ---------- commerce schema (real prices from the price engine) ---------- */
function validFrom() { return new Date().toISOString().slice(0, 10); }
function validUntil() { const d = new Date(); d.setUTCDate(d.getUTCDate() + 2); return d.toISOString().slice(0, 10); }
function shopLd() {
  const offers = [];
  for (const prod of [shop[0], shop[2]]) for (const g of prod.grades) for (const v of g.variants) {
    if (!['25g', '50g', '100g', '250g', '500g', '1kg'].includes(v.id)) continue;
    const pepper = prod.id === 'black-pepper';
    offers.push({
      '@type': 'Product', name: pepper ? `Senvora black pepper, ${v.label} pouch` : `Senvora green cardamom ${g.sub || g.label}, ${v.label} pouch`,
      description: (pepper ? `Whole black peppercorns, sourced from Kerala. ${v.label} pack.` : `Whole green cardamom (elaichi) pods, ${g.label} ${g.sub || ''}, from Idukki, Kerala. ${v.label} pack.`).replace(/\s+/g, ' '),
      brand: { '@type': 'Brand', name: site.name }, category: 'Spices',
      image: absUrl(`assets/packs/${v.img}`),
      offers: { '@type': 'Offer', priceCurrency: 'INR', price: String(v.price), availability: 'https://schema.org/InStock', itemCondition: 'https://schema.org/NewCondition', priceValidUntil: validUntil(), validFrom: validFrom(), url: absUrl('products/'), seller: { '@id': `${site.url}/#organization` } },
    });
  }
  return [{ '@context': 'https://schema.org', '@type': 'ItemList', name: 'Senvora green cardamom retail packs', itemListElement: offers.map((o, i) => ({ '@type': 'ListItem', position: i + 1, item: o })) }];
}
function priceLd() {
  const kg = grades.map((g) => retailPerKg(g, 1) - 1);
  const wh = grades.map((g) => wholesalePerKg(g));
  return [{
    '@context': 'https://schema.org', '@type': 'Product', name: 'Green cardamom (elaichi), whole pods, Idukki',
    description: `Green cardamom price per kg by grade, updated ${updatedLabel} from the Spices Board auction.`,
    brand: { '@type': 'Brand', name: site.name }, category: 'Spices', image: absUrl('og-image.jpg'),
    offers: { '@type': 'AggregateOffer', priceCurrency: 'INR', lowPrice: String(Math.min(...wh)), highPrice: String(Math.max(...kg)), offerCount: grades.length * 2, availability: 'https://schema.org/InStock', priceValidUntil: validUntil(), validFrom: validFrom(), url: absUrl('products/green-cardamom-price-list/') },
  }];
}


// Product + price markup for each product page (AggregateOffer over the real retail packs, returns policy stated).
function productLd(prod, url, name, description, image) {
  const prices = prod.grades.flatMap((g) => g.variants).map((v) => v.price);
  return [{
    '@context': 'https://schema.org', '@type': 'Product', name, description,
    brand: { '@type': 'Brand', name: site.name }, category: 'Spices', image: absUrl(image),
    url: absUrl(url),
    offers: {
      '@type': 'AggregateOffer', priceCurrency: 'INR', lowPrice: String(Math.min(...prices)), highPrice: String(Math.max(...prices)), offerCount: prices.length,
      availability: 'https://schema.org/InStock', itemCondition: 'https://schema.org/NewCondition', priceValidUntil: validUntil(), url: absUrl(url),
      seller: { '@id': `${site.url}/#organization` },
      hasMerchantReturnPolicy: { '@type': 'MerchantReturnPolicy', applicableCountry: 'IN', returnPolicyCategory: 'https://schema.org/MerchantReturnNotPermitted' },
    },
  }];
}

const journalClasses = ['one', 'two', 'three'];
const sampleWa = whatsappLink('Hello Senvora Spices, I would like to request a cardamom sample.');

/* =========================================================
   HOME (keeps the approved animated design, now pre-rendered)
   ========================================================= */
const homeFaq = [
  { q: 'Where does Senvora Spices\u2019 green cardamom come from?', a: 'It comes from our own 5-acre farm at Muthanmudi, Pallivasal, Idukki, Kerala. We pick from August to December in 5 rounds as the pods ripen.' },
  { q: 'What is the cardamom (elaichi) price today?', a: 'Cardamom prices change every day with the Spices Board auction. Our live rate for each size, retail and wholesale, is on the {link:products/green-cardamom-price-list/|cardamom price list}.' },
  { q: 'Which size should I buy: 8 mm, 7 mm or 6 mm?', a: '8 mm Extra Bold pods are the largest and plumpest, a good choice when you want the pods to look and smell their best. 7 mm Bold suits daily chai, sweets and baking. 6 mm is a value size for blends, bakery and mixes. Read the {link:journal/which-cardamom-grade-should-i-buy/|grade guide} to compare.' },
  { q: 'How do I order green cardamom online in India?', a: 'Choose a size and weight in the {link:products/|shop} and send the order on WhatsApp +91 89395 35151. We take advance payment by UPI or bank transfer and send by tracked courier. See {link:shipping-and-returns/|shipping and returns}.' },
  { q: 'Do you sell cardamom wholesale or for export?', a: 'Yes. Wholesale prices apply from 25 kg, and we quote Gulf export orders on request. See {link:india/bulk-cardamom-wholesale/|bulk and wholesale} and the {link:export/|export process}.' },
];
const aboutFaq = [
  { q: 'Is Senvora Spices the same business as Heritage Spices?', a: 'Yes. Senvora Spices was earlier called Heritage Spices. It is the same family, the same farm at Muthanmudi, Pallivasal, Idukki, and the same WhatsApp number. Only the name and the website address changed, to senvoraspices.com.' },
  { q: 'Who runs Senvora Spices?', a: 'Senvora Spices is a family-run business founded by Manoj. The family has farmed cardamom at Muthanmudi, Pallivasal, Idukki for about 25 years, since his grandfather started the farm.' },
  { q: 'Where is the Senvora Spices farm?', a: 'Our own 5-acre cardamom farm is at Muthanmudi, Pallivasal, in the Idukki district of Kerala. The business address is in Chennai, Tamil Nadu.' },
  { q: 'When is the cardamom harvested?', a: 'We pick from August to December, in 5 rounds, as the pods ripen.' },
  { q: 'How is the cardamom dried?', a: 'After picking, the pods are dried at a drying facility that we rent.' },
  { q: 'Is Senvora cardamom certified organic?', a: 'We do not claim organic status or any certification on this site. We are registered as a micro enterprise under Udyam (UDYAM-TN-02-0531426). We will add FSSAI and export registrations here only once we hold them.' },
];

function homeMain(ctx) {
  const img = (name) => href(ctx, `assets/img/${name}`);
  const stage = (name) => href(ctx, `assets/stages/${name}`);
  const ugc = (name) => href(ctx, `assets/ugc/${name}`);
  const heroGrade = grades.find((g) => g.id === '7mm');
  const heroFrom = grades.map((g) => retailPerKg(g, 1)).reduce((a, b) => Math.min(a, b));
  const heroPrice = (retailPerKg(heroGrade, 1) - 1).toLocaleString('en-IN');
  return `
    <div id="top"></div>
    <canvas class="float-pod" data-float-pod data-frames="${href(ctx, 'assets/pod/f')}" data-count="62" width="560" height="273" aria-hidden="true"></canvas>
    <section class="range-hero" aria-labelledby="hero-title" data-pod="0.78,0.52,340,-4,0" data-pod-m="0.74,0.87,300,-4,0">
      <a class="range-banner" href="${href(ctx, 'products/')}" aria-label="Shop the Senvora Spices range">
        <picture><source media="(max-width: 720px)" srcset="${href(ctx, 'assets/m/hero-m2.webp')}" width="780" height="617" /><img src="${href(ctx, 'assets/range-banner-900.webp')}" srcset="${href(ctx, 'assets/range-banner-640.webp')} 640w, ${href(ctx, 'assets/range-banner-900.webp')} 900w, ${href(ctx, 'assets/range-banner-1672.webp')} 1400w" sizes="(max-width: 1400px) 100vw, 1400px" alt="Senvora Spices: green cardamom from our own farm in Idukki, Kerala, with black pepper and tea powder" width="1400" height="788" fetchpriority="high" decoding="async" /></picture>
      </a>
      <div class="range-copy">
        <p class="eyebrow">Buy cardamom (elaichi) · Idukki, Kerala</p>
        <h1 id="hero-title">Pure Cardamom.<br /><em>Rooted in Idukki.</em></h1>
        <p class="hero-lede">Green cardamom (elaichi) grown on our own farm in Idukki, Kerala, plus black pepper and tea powder. Add packs to your cart and order on WhatsApp, or ask for wholesale and export rates.</p>
        <p class="hero-markets">Supplying buyers across <a href="${href(ctx, 'india/')}">India</a> and importers in the <a href="${href(ctx, 'markets/uae/')}">UAE</a>, <a href="${href(ctx, 'markets/saudi-arabia/')}">Saudi Arabia</a>, <a href="${href(ctx, 'markets/qatar/')}">Qatar</a> and the <a href="${href(ctx, 'markets/')}">Gulf</a>.</p>
        <div class="hero-actions">
          <a class="solid-button" href="${href(ctx, 'products/')}">Shop our range <span aria-hidden="true">↗</span></a>
          <a class="text-button" href="${href(ctx, 'products/green-cardamom-price-list/')}">Cardamom price today: ₹${heroPrice}/kg <span aria-hidden="true">→</span></a>
        </div>
      </div>
    </section>

    ${festiveOn ? festiveHome(ctx) : ''}

    <section class="m-only m-range" aria-labelledby="m-range-title">
      <div class="m-kick">Our products</div>
      <h2 id="m-range-title">Our range</h2>
      <div class="m-best">
        ${[shop[0], shop[2], shop[1]].map((p, n) => {
          const vs = p.grades.flatMap((g) => g.variants);
          const from = Math.min(...vs.map((v) => v.price));
          const label = { 'green-cardamom': 'Cardamom', 'black-pepper': 'Black pepper', 'tea-powder': 'Tea powder' }[p.id] || p.name;
          return `<a href="${href(ctx, p.link)}"><img src="${href(ctx, `assets/m/pk${n + 1}.webp`)}" alt="${esc(p.alt)}" width="140" height="140" loading="lazy" decoding="async" /><b>${esc(label)}</b><span>from ₹${from.toLocaleString('en-IN')}</span></a>`;
        }).join('')}
      </div>
    </section>


    <section class="cflow" id="shop-range" aria-labelledby="cflow-title" data-cflow>
      <div class="cflow-head">
        <div class="section-kicker">The range</div>
        <h2 id="cflow-title">Discover <em>what is inside.</em></h2>
      </div>
      <div class="cflow-stage">
        ${[shop[0], shop[2], shop[1]].map((p, n) => {
          const vs = p.grades.flatMap((g) => g.variants);
          const pic = (vs.find((v) => v.id === '250g') || vs[0]).img;
          return `<a class="cflow-item" data-cf-item href="${href(ctx, p.link)}" data-pos="${n === 0 ? 0 : n === 1 ? 1 : -1}" aria-label="${esc(p.name)}"><img src="${href(ctx, 'assets/packs/' + pic)}" alt="${esc(p.alt)}" width="400" height="400" ${n === 0 ? '' : 'loading="lazy" '}decoding="async" /></a>`;
        }).join('')}
      </div>
      <div class="cflow-controls">
        <button type="button" class="cflow-arrow" data-cf-prev aria-label="Previous product">‹</button>
        <div class="cflow-captions">
          ${[shop[0], shop[2], shop[1]].map((p, n) => {
            const vs = p.grades.flatMap((g) => g.variants);
            const from = Math.min(...vs.map((v) => v.price));
            const line = { 'green-cardamom': 'From our own farm in Idukki, Kerala', 'black-pepper': 'Whole peppercorns, sourced from Kerala', 'tea-powder': 'Premium tea powder for daily chai' }[p.id];
            return `<div class="cflow-caption" data-cf-caption${n === 0 ? '' : ' hidden'}><strong>${p.name}</strong><span>${line} · From ₹${from.toLocaleString('en-IN')}</span><a class="solid-button" href="${href(ctx, p.link)}">Shop ${p.name.toLowerCase()} <span aria-hidden="true">↗</span></a></div>`;
          }).join('')}
        </div>
        <button type="button" class="cflow-arrow" data-cf-next aria-label="Next product">›</button>
      </div>
    </section>

    <section class="intro-section" id="story" aria-labelledby="story-title" data-pod="0.5,0.62,230,10,1">
      <div class="section-kicker">01 / The farm</div>
      <div class="intro-grid">
        <h2 id="story-title">A small pod.<br /><em>A lasting impression.</em></h2>
        <div class="intro-text">
          <p>We believe exceptional cardamom begins with exceptional care. From our own farm in Idukki to careful selection and preparation, every pod carries the character of its origin.</p>
          <a class="arrow-link" href="${href(ctx, 'about/')}">Our story <span>↗</span></a>
        </div>
      </div>
      <div class="intro-photos">
        <figure class="photo photo-tall">
          <img src="${img('plant.webp')}" alt="Cardamom plants growing in the shade of tall trees on our farm in Idukki" width="1000" height="1500" loading="lazy" decoding="async" />
          <figcaption>Grown in the shade of the hills</figcaption>
        </figure>
        <figure class="photo photo-wide">
          <img src="${img('farmers.webp')}" alt="A handful of freshly picked green cardamom pods from our farm" width="900" height="1158" loading="lazy" decoding="async" />
          <figcaption>Picked and sorted by hand</figcaption>
        </figure>
      </div>
    </section>

    <section class="explode" id="products" data-explode aria-labelledby="explode-title">
      <div class="explode-head">
        <div class="section-kicker">02 / Look inside</div>
        <h2 id="explode-title">Look inside<br /><em>our spices.</em></h2>
        <div class="explode-tabs" role="group" aria-label="Choose a spice">
          <button type="button" class="explode-tab is-active" data-ex-tab="cardamom" aria-pressed="true">Green cardamom</button>
          <button type="button" class="explode-tab" data-ex-tab="pepper" aria-pressed="false">Black pepper</button>
          <button type="button" class="explode-tab" data-ex-tab="tea" aria-pressed="false">Tea powder</button>
        </div>
        <p data-ex-set="cardamom">Keep scrolling and the pod opens up: the whole pod, the pod split open, and the seeds that carry the aroma.</p>
        <p data-ex-set="pepper" hidden>Keep scrolling: whole peppercorns, crushed pepper and freshly ground pepper.</p>
        <p data-ex-set="tea" hidden>Keep scrolling: the fresh leaf, the dried leaf and the finished tea powder.</p>
      </div>
      <div class="explode-track" data-explode-track>
        <div class="explode-sticky">
          <div class="explode-glow"></div>
          <div class="explode-stage" data-explode-stage data-ex-set="cardamom">
            <div class="ex ex-seeds"><img src="${stage('seeds.webp')}" alt="Cardamom seeds" width="380" height="237" loading="lazy" decoding="async" /></div>
            <img class="ex ex-seed es1" src="${stage('seed-1.webp')}" alt="" width="184" height="114" loading="lazy" />
            <img class="ex ex-seed es2" src="${stage('seed-1.webp')}" alt="" width="184" height="114" loading="lazy" />
            <img class="ex ex-seed es3" src="${stage('seed-1.webp')}" alt="" width="184" height="114" loading="lazy" />
            <div class="ex ex-open"><img src="${stage('open.webp')}" alt="A green cardamom pod split open to show the seeds" width="900" height="527" loading="lazy" decoding="async" /></div>
            <div class="ex ex-whole"><img src="${stage('whole.webp')}" alt="A whole green cardamom pod" width="690" height="310" loading="lazy" decoding="async" /></div>
            <span class="ex-label ex-label-whole">01 · Whole pod</span>
            <span class="ex-label ex-label-open">02 · Inside the pod</span>
            <span class="ex-label ex-label-seeds">03 · The seeds</span>
          </div>
          <div class="explode-stage" data-explode-stage data-ex-set="pepper" hidden>
            <div class="ex ex-seeds"><img src="${stage('pepper-ground.webp')}" alt="A mound of freshly ground black pepper" width="391" height="312" loading="lazy" decoding="async" /></div>
            <img class="ex ex-seed es1" src="${stage('pepper-seed.webp')}" alt="" width="184" height="186" loading="lazy" />
            <img class="ex ex-seed es2" src="${stage('pepper-seed.webp')}" alt="" width="184" height="186" loading="lazy" />
            <img class="ex ex-seed es3" src="${stage('pepper-seed.webp')}" alt="" width="184" height="186" loading="lazy" />
            <div class="ex ex-open"><img src="${stage('pepper-crushed.webp')}" alt="Crushed black pepper" width="399" height="317" loading="lazy" decoding="async" /></div>
            <div class="ex ex-whole"><img src="${stage('pepper-whole.webp')}" alt="A cluster of whole black peppercorns" width="395" height="336" loading="lazy" decoding="async" /></div>
            <span class="ex-label ex-label-whole">01 · Whole peppercorns</span>
            <span class="ex-label ex-label-open">02 · Crushed</span>
            <span class="ex-label ex-label-seeds">03 · Freshly ground</span>
          </div>
          <div class="explode-stage" data-explode-stage data-ex-set="tea" hidden>
            <div class="ex ex-seeds"><img src="${stage('tea-powder.webp')}" alt="A mound of dark tea powder" width="391" height="312" loading="lazy" decoding="async" /></div>
            <div class="ex ex-open"><img src="${stage('tea-dried.webp')}" alt="Dried black tea leaves" width="399" height="317" loading="lazy" decoding="async" /></div>
            <div class="ex ex-whole"><img src="${stage('tea-leaf.webp')}" alt="A fresh tea leaf and bud" width="395" height="336" loading="lazy" decoding="async" /></div>
            <span class="ex-label ex-label-whole">01 · Fresh leaf</span>
            <span class="ex-label ex-label-open">02 · Dried leaf</span>
            <span class="ex-label ex-label-seeds">03 · Tea powder</span>
          </div>
        </div>
      </div>
      <div class="stage-cards" data-ex-set="cardamom">
        <article class="info-card"><span class="card-index">01 · WHOLE POD</span><h3>What buyers judge first</h3><p>Colour, size, aroma and cleanliness are what we select for, and what we invite you to check against your own specification in a sample.</p></article>
        <article class="info-card"><span class="card-index">02 · INSIDE THE POD</span><h3>Where the aroma lives</h3><p>The husk protects small dark seeds until the pod is opened, which is why whole pods hold their fragrance well in storage and transit.</p></article>
        <article class="info-card"><span class="card-index">03 · THE SEEDS</span><h3>Where it is used</h3><p>Arabic coffee, tea and karak, sweets and desserts, rice dishes and spice blends. <a class="arrow-link" href="${href(ctx, 'journal/cardamom-in-arabic-coffee/')}">Cardamom in Arabic coffee <span>↗</span></a></p></article>
      </div>
      <div class="stage-cards" data-ex-set="pepper" hidden>
        <article class="info-card"><span class="card-index">01 · WHOLE PEPPERCORNS</span><h3>Sourced from Kerala</h3><p>We sell whole black peppercorns. Look for dark, firm, wrinkled berries of fairly even size and a sharp aroma when crushed.</p></article>
        <article class="info-card"><span class="card-index">02 · CRUSHED</span><h3>Crack it fresh</h3><p>Crushing whole pepper just before cooking releases its aroma and heat. A mortar or a coarse grinder does the job.</p></article>
        <article class="info-card"><span class="card-index">03 · FRESHLY GROUND</span><h3>Grind as you cook</h3><p>Ground pepper fades faster than whole berries, so keep them whole and grind what you need. <a class="arrow-link" href="${href(ctx, 'journal/whole-vs-ground-black-pepper-how-to-buy-and-store/')}">Whole vs ground pepper <span>↗</span></a></p></article>
      </div>
      <div class="stage-cards" data-ex-set="tea" hidden>
        <article class="info-card"><span class="card-index">01 · FRESH LEAF</span><h3>Where tea begins</h3><p>Black tea starts as a fresh green leaf and bud picked from the tea plant.</p></article>
        <article class="info-card"><span class="card-index">02 · DRIED LEAF</span><h3>Withered, rolled, dried</h3><p>The leaf is withered, rolled and dried, which turns it dark and gives black tea its strong flavour.</p></article>
        <article class="info-card"><span class="card-index">03 · TEA POWDER</span><h3>Ready for daily chai</h3><p>Our tea powder is made for strong, everyday chai. Wholesale on request. <a class="arrow-link" href="${href(ctx, 'products/tea-powder/')}">Tea powder <span>↗</span></a></p></article>
      </div>
      <div class="detail-strip" data-ex-set="cardamom">
        <dl>
          <div><dt>Origin</dt><dd>Idukki, Kerala</dd></div>
          <div><dt>Source</dt><dd>Our own 5-acre farm, Muthanmudi, Idukki</dd></div>
          <div><dt>Format</dt><dd>Whole green cardamom</dd></div>
        </dl>
        <a class="solid-button" href="${href(ctx, 'products/green-cardamom/')}">See specifications <span aria-hidden="true">↗</span></a>
      </div>
      <p class="pack-line">Retail packs <strong>25 g to 10 kg</strong> · Wholesale on request · <a href="${href(ctx, 'products/green-cardamom-price-list/')}">Cardamom price today</a> · Now also <a href="${href(ctx, 'products/tea-powder/')}">tea powder</a></p>
    </section>

    <section class="m-only m-story" aria-labelledby="m-story-title">
      <div class="m-pad">
        <div class="m-kick">The farm</div>
        <h2 id="m-story-title">A small pod.<br /><em>A lasting impression.</em></h2>
        <p>Our grandfather started this farm at Muthanmudi, Pallivasal, Idukki about 25 years ago. We pick from August to December, in five rounds, as the pods ripen.</p>
        <p class="m-facts">5 acres <i>·</i> 25 years <i>·</i> 5 pickings</p>
      </div>
      <img class="m-blob m-blob-plant" src="${href(ctx, 'assets/m/plant-m.webp')}" alt="Cardamom plants growing in the shade on our farm in Idukki" width="620" height="741" loading="lazy" decoding="async" />
      <img class="m-blob m-blob-hand" src="${href(ctx, 'assets/m/hand-m.webp')}" alt="A handful of freshly picked green cardamom pods from our farm" width="620" height="654" loading="lazy" decoding="async" />
      <div class="m-pad">
        <div class="m-kick">Picked and sorted</div>
        <h2>Chosen for colour,<br /><em>aroma and size</em></h2>
        <p>Pods are picked and sorted by hand, then selected for colour, aroma and condition before they are prepared for sale.</p>
        <a class="m-link" href="${href(ctx, 'products/')}">View the range</a>
      </div>
    </section>

    <section class="m-only m-gallery" aria-labelledby="m-gallery-title">
      <div class="m-kick">From the farm</div>
      <h2 id="m-gallery-title">Idukki, <em>as it grows</em></h2>
      <div class="m-grid">
        <img src="${href(ctx, 'assets/m/g0.webp')}" alt="Green cardamom pods and a flower on the plant" width="480" height="480" loading="lazy" decoding="async" />
        <img src="${href(ctx, 'assets/m/g1.webp')}" alt="Black pepper vines with green berries" width="480" height="480" loading="lazy" decoding="async" />
        <img src="${href(ctx, 'assets/m/g2.webp')}" alt="Cardamom stalks in the shade on the farm" width="480" height="480" loading="lazy" decoding="async" />
        <img src="${href(ctx, 'assets/m/g3.webp')}" alt="A hand holding green cardamom pods" width="480" height="480" loading="lazy" decoding="async" />
      </div>
      <p class="m-follow">Follow <a href="https://www.instagram.com/senvora_spices/" target="_blank" rel="noopener">@senvora_spices</a></p>
    </section>

    <section class="guide-chips" aria-labelledby="guides-title">
      <div class="section-kicker">Popular guides</div>
      <h2 id="guides-title">Read before you buy</h2>
      <div class="chip-row">
        <a href="${href(ctx, 'products/green-cardamom-price-list/')}">Cardamom price today</a>
        <a href="${href(ctx, 'cardamom-price-today-in-idukki/')}">Cardamom price in Idukki</a>
        <a href="${href(ctx, 'journal/indian-cardamom-grades-agb-ageb-explained/')}">Cardamom grades explained</a>
        <a href="${href(ctx, 'journal/how-long-does-green-cardamom-last/')}">How long cardamom lasts</a>
        <a href="${href(ctx, 'journal/how-to-store-green-cardamom-keep-aroma/')}">How to store cardamom</a>
        <a href="${href(ctx, 'products/cardamom-seeds/')}">Cardamom seeds</a>
        <a href="${href(ctx, 'journal/cardamom-packing-for-export-what-to-specify/')}">Packing for export</a>
        <a href="${href(ctx, 'journal/how-to-make-strong-masala-chai-tea-powder-cardamom/')}">Strong masala chai</a>
        <a href="${href(ctx, 'journal/whole-vs-ground-black-pepper-how-to-buy-and-store/')}">Whole vs ground pepper</a>
        <a href="${href(ctx, 'markets/')}">Gulf markets</a>
        <a href="${href(ctx, 'journal/')}">All articles</a>
      </div>
    </section>

    <section class="markets-section" id="markets" aria-labelledby="markets-title" data-pod="0.455,0.62,230,8,1">
      <div class="markets-visual"><img class="markets-photo" src="${img('markets.webp')}" alt="Green cardamom pods in a wooden spoon on jute cloth, the way they are used in chai and Arabic coffee" width="1400" height="1102" loading="lazy" decoding="async" /></div>
      <div class="markets-copy"><div class="section-kicker">03 / From our hills</div><h2 id="markets-title">From Idukki<br /><em>to Gulf kitchens.</em></h2><p>Rooted in Kerala. Prepared for the world. Senvora Spices is building thoughtful supply relationships with buyers who value a traceable beginning and a distinctive finish, starting with the Gulf.</p>
        <div class="market-list">${markets.map((m) => `<a href="${href(ctx, `markets/${m.slug}/`)}">${m.short}</a>`).join('')}</div>
        <a class="solid-button" href="${href(ctx, 'markets/')}">Explore our markets <span>↗</span></a></div>
    </section>

    <section class="contact-section" id="contact" aria-labelledby="contact-title">
      <div class="contact-pattern" aria-hidden="true"></div><div class="section-kicker">04 / Let’s talk</div>
      <div class="contact-grid" data-pod="0.86,0.42,250,-10,1" data-pod-m="0.84,0.12,300,-10,1">
        <div><h2 id="contact-title">A better conversation<br /><em>starts with one pod.</em></h2><p>Tell us what you are looking for, where you are sourcing from, and how we can help you bring Kerala cardamom to your market.</p></div>
        <div class="contact-actions">
          <a class="solid-button" href="${tel}">Call ${site.phoneDisplay} <span>↗</span></a>
          <a class="outline-button dark-outline" href="${waHello}" target="_blank" rel="noopener" data-track="whatsapp">Chat on WhatsApp <span>↗</span></a>
          <a class="outline-button dark-outline" href="mailto:${site.email}">${site.email} <span>↗</span></a>
          <a class="outline-button dark-outline" href="${href(ctx, 'request-a-sample/')}">Request a sample <span>↗</span></a>
        </div>
      </div>
    </section>
    <section class="content-wrap narrow home-faq" aria-labelledby="home-faq-title">
      <h2 id="home-faq-title" class="h2-small">Common questions</h2>
      ${faqList(homeFaq, ctx)}
    </section>`.replace(/\{link:([^|}]+)\|([^}]+)\}/g, (_, p, l) => `<a href="${href(ctx, p)}">${l}</a>`);
}

/* =========================================================
   Inner pages
   ========================================================= */
function aboutMain(ctx) {
  return `
  ${pageHero(ctx, {
    kicker: 'About Senvora Spices',
    h1: 'Rooted in Idukki.<br /><em>Built for global kitchens.</em>',
    lede: 'Senvora Spices is an export business built around one ingredient we care deeply about: green cardamom from the hills of Idukki, Kerala.',
    crumbs: [{ name: 'About' }],
  })}
  <div class="content-wrap">
    <section class="prose">
      <h2>Our story</h2>
      <figure class="about-photo"><img src="${href(ctx, 'assets/ugc/dewy.webp')}" alt="Young green cardamom pods and a white-and-pink flower on the plant on our farm in Idukki" width="1600" height="900" loading="lazy" decoding="async" /><figcaption>Young pods and a cardamom flower on our farm in Idukki</figcaption></figure>
      <p>Cardamom is often called the queen of spices, and Kerala’s Idukki district is one of the places it has long been grown. We started Senvora Spices to bring that harvest to buyers who care about where their ingredients begin, and who want a supplier that communicates clearly.</p>
      <p>We grow our cardamom on our own farm in Idukki, and we select pods carefully for colour, aroma and condition before they are prepared for export. Our focus today is on importers, wholesalers and food and beverage businesses in the Gulf, where cardamom is part of everyday hospitality.</p>
    </section>
    <section class="prose" id="our-farm">
      <h2>Our farm in Muthanmudi, Idukki</h2>
      <ul>
        <li><strong>Where:</strong> Muthanmudi, Pallivasal, Idukki district, Kerala.</li>
        <li><strong>Size:</strong> 5 acres of green cardamom.</li>
        <li><strong>Experience:</strong> about 25 years. The farm was started by our grandfather and is run by our family.</li>
        <li><strong>Harvest:</strong> August to December, in 5 rounds as the pods ripen.</li>
        <li><strong>Drying:</strong> we rent a drying facility for drying and moisture control after harvest.</li>
        <li><strong>Why it matters:</strong> because the cardamom comes from our own plants, we can tell you where each lot grew and when it was picked.</li>
      </ul>
    </section>
    <section class="prose">
      <h2>Senvora Spices at a glance</h2>
      <ul>
        <li><strong>What we are:</strong> Senvora Spices, also written Senvora Spices Idukki, a green cardamom (elaichi) grower and supplier based in Pallivasal, Idukki, Kerala, India, selling cardamom grown on its own farm. We are not affiliated with other businesses that use a similar name.</li>
        <li><strong>What we supply:</strong> whole green cardamom pods; cardamom seeds on request.</li>
        <li><strong>Who we supply:</strong> wholesalers, traders, masala and chai blenders, coffee blenders, restaurants, retail packers and importers.</li>
        <li><strong>Where we supply:</strong> India, and the UAE, Saudi Arabia, Qatar, Kuwait, Oman and Bahrain.</li>
        <li><strong>Languages:</strong> English and Arabic.</li>
        <li><strong>How to order:</strong> choose a size and weight in the {link:products/|shop}, or send your requirements for a sample and quotation. See the {link:products/green-cardamom-price-list/|grade-wise price list}.</li>
        <li><strong>Registration:</strong> Udyam-registered micro enterprise (Government of India, Ministry of MSME), Udyam Registration Number UDYAM-TN-02-0531426. FSSAI registration is in progress.</li>
        <li><strong>Contact:</strong> WhatsApp +91 89395 35151, senvoraspices@gmail.com.</li>
        <li><strong>Learn more:</strong> {link:green-cardamom-guide/|green cardamom buyer’s guide} · {link:faq/|frequently asked questions} · {link:india/|buying in India} · {link:markets/|Gulf markets}.</li>
      </ul>
    </section>
    <section>
      <h2 class="h2-small">What we stand for</h2>
      <div class="card-grid three">
        <article class="info-card"><span class="card-index">01</span><h3>A traceable origin</h3><p>We grow it on our own farm in Idukki, so we can tell you exactly where your cardamom came from and who grew it.</p></article>
        <article class="info-card"><span class="card-index">02</span><h3>Careful selection</h3><p>Pods are chosen for a clean aroma, even colour and good condition, because small differences are easy to taste.</p></article>
        <article class="info-card"><span class="card-index">03</span><h3>Clear communication</h3><p>Written specifications, samples before orders, and straight answers on availability, packing and paperwork.</p></article>
      </div>
    </section>
    <section class="prose">
      <h2>Where our cardamom grows</h2>
      <p>Idukki sits in the Western Ghats, a cool, humid, rainy landscape that suits cardamom. Plants grow under tall shade trees, and pods are picked in 5 rounds between August and December as they ripen. You can read more in our journal note on {link:journal/why-idukki-cardamom-has-a-character-of-its-own/|why Idukki cardamom has a character of its own}.</p>
      <h2>Who we work with</h2>
      <p>We talk to spice importers and wholesalers, coffee and tea blenders, bakeries and sweet makers, and food manufacturers. If you buy for the {link:markets/uae/|UAE}, {link:markets/saudi-arabia/|Saudi Arabia}, {link:markets/qatar/|Qatar}, {link:markets/kuwait/|Kuwait}, {link:markets/oman/|Oman} or {link:markets/bahrain/|Bahrain}, we would be glad to hear from you. Buyers from other countries are welcome to get in touch too.</p>
      <h2>Working with us</h2>
      <p>Read how an order works on our {link:export/|export process page}, browse the {link:faq/|frequently asked questions}, or {link:request-a-sample/|request a sample} to begin.</p>
      <h2>About Senvora Spices: common questions</h2>
      ${faqList(aboutFaq, ctx)}
    </section>
  </div>
  ${ctaBand(ctx, { kicker: 'Start a conversation', title: 'Tell us what you are looking for.', text: 'A short message is enough. We will reply with next steps.', primary: { label: 'Request a sample', path: 'request-a-sample/' }, secondary: { label: 'Chat on WhatsApp', path: waHello, external: true } })}`
    .replace(/\{link:([^|}]+)\|([^}]+)\}/g, (_, p, l) => `<a href="${href(ctx, p)}">${l}</a>`);
}

const inr = (n) => '₹' + n.toLocaleString('en-IN');

function orderPanel(ctx, prod, { link = true } = {}) {
  const multi = prod.grades.length > 1;
  const g0 = prod.grades.find((g) => g.id === prod.defaultGrade) || prod.grades[0];
  const v0 = g0.variants.find((x) => x.id === '1kg') || g0.variants[0];
  const gl = (g) => (multi ? ` (${g.label})` : '');
  const msg = (g, v) => `Hello Senvora Spices, I would like to order:\n\n${prod.name}${gl(g)} - ${v.label} x 1\nPrice: ${inr(v.price)}\n\nName:\nCity and PIN code:\n\nPlease confirm availability and delivery.`;
  const data = JSON.stringify({
    name: prod.name, id: prod.id, wa: site.whatsapp, multi,
    grades: prod.grades.map((g) => ({ id: g.id, label: g.label, variants: g.variants.map((v) => ({ id: v.id, label: v.label, price: v.price, perKg: v.perKg, img: href(ctx, `assets/packs/${v.img}`) })) })),
  });
  return `
  <article class="order-panel" data-order data-config='${data.replace(/'/g, '&#39;')}'>
    <div class="op-media"><img data-op-img src="${href(ctx, `assets/packs/${v0.img}`)}" alt="${prod.alt}" width="900" height="900" decoding="async" /></div>
    <div class="op-body">
      <h2 class="op-title">${prod.name}</h2>
      <p class="op-short">${prod.short}</p>
      ${multi ? `<label class="op-field"><span>Size</span>
        <select data-op-grade aria-label="Choose size">${prod.grades.map((g) => `<option value="${g.id}"${g.id === g0.id ? ' selected' : ''}>${g.label} · ${g.sub}</option>`).join('')}</select>
      </label>` : ''}
      <div class="op-row">
        <label class="op-field"><span>Weight</span>
          <select data-op-weight aria-label="Choose weight">${g0.variants.map((v) => `<option value="${v.id}"${v.id === v0.id ? ' selected' : ''}>${v.label} · ${inr(v.price)}</option>`).join('')}</select>
        </label>
        <div class="op-field"><span>Quantity</span>
          <div class="op-qty"><button type="button" data-op-minus aria-label="Decrease quantity">−</button><output data-op-qty>1</output><button type="button" data-op-plus aria-label="Increase quantity">+</button></div>
        </div>
      </div>
      <div class="op-price"><strong data-op-total>${inr(v0.price)}</strong><small data-op-per>${inr(v0.perKg)} / kg</small></div>
      <button type="button" class="solid-button op-order" data-op-add>Add to cart <span aria-hidden="true">+</span></button>
      <p class="op-added" data-op-added role="status" hidden>Added to your cart. <a href="${href(ctx, 'cart/')}">View cart and place order</a></p>
      <p class="op-note">Prices follow the daily market. Delivery extra. Final price confirmed on WhatsApp.</p>
      ${link ? `<a class="arrow-link" href="${href(ctx, prod.link)}">Details <span>↗</span></a>` : ''}
    </div>
  </article>`;
}


function cartMain(ctx) {
  return `
  <div class="cart-shell" data-cart data-packs="${href(ctx, 'assets/packs/')}" data-wa="${site.whatsapp}">
    <section class="cart-left">
      <img class="cart-logo" src="${href(ctx, 'assets/senvora-spices-logo.svg')}" alt="" width="160" height="39" />
      <h1 class="cart-title">Checkout</h1>
      <div class="cart-form" data-cart-form>
        <label class="cart-field"><span>Full name</span><input type="text" data-cart-name autocomplete="name" placeholder="Your name" /></label>
        <div class="cart-row">
          <label class="cart-field"><span>City</span><input type="text" data-cart-city autocomplete="address-level2" placeholder="e.g. Chennai" /></label>
          <label class="cart-field"><span>PIN code</span><input type="text" data-cart-pin inputmode="numeric" maxlength="6" autocomplete="postal-code" placeholder="6 digits" /></label>
        </div>
        <label class="cart-field"><span>Full address (optional, we can ask on WhatsApp)</span><input type="text" data-cart-addr autocomplete="street-address" placeholder="House, street, area" /></label>
        <p class="op-error" data-cart-error role="alert" hidden>Please add your name, city and a 6-digit PIN code so we can confirm delivery.</p>
        <div class="cart-note"><strong>How it works.</strong> Tap Place Order and we receive your order with your details. We confirm stock, delivery charge and payment with you on WhatsApp before dispatch.</div>
        <a class="cart-place" data-cart-place href="#" target="_blank" rel="noopener">Place Order · <span data-cart-total>₹0</span></a>
      </div>
      <a class="cart-back" href="${href(ctx, 'products/')}">← Continue shopping</a>
    </section>
    <aside class="cart-right" aria-label="Your cart">
      <h2 class="cart-eyebrow">Your cart · <span data-cart-n>0</span> items</h2>
      <div class="cart-items" data-cart-items></div>
      <div class="cart-sum" data-cart-sum>
        <div><span>Subtotal</span><span data-cart-sub>₹0</span></div>
        <div><span>Delivery</span><span>Confirmed after you order</span></div>
        <div class="cart-sum-total"><span>Total</span><span data-cart-total2>₹0</span></div>
      </div>
      <p class="cart-clear"><button type="button" data-cart-clear>Clear cart</button></p>
    </aside>
    <div class="cart-empty" data-cart-empty hidden>
      <h2>Your cart is empty</h2>
      <p>Pick a pack size and add it to your cart.</p>
      <a class="solid-button" href="${href(ctx, 'products/')}">Shop green cardamom <span aria-hidden="true">↗</span></a>
    </div>
    <noscript><p class="cart-noscript">The cart needs JavaScript. You can still order by <a href="${waHello}" target="_blank" rel="noopener">WhatsApp</a>.</p></noscript>
  </div>`;
}

function priceListMain(ctx) {
  const inrk = (n) => inr(n) + ' / kg';
  const rows = grades.map((g) => `
    <tr>
      <th scope="row"><strong>${g.code}</strong> ${g.name}<small>${g.size}</small></th>
      <td>${g.use}</td>
      <td data-label="Retail, 1 kg pack">${inrk(retailPerKg(g, 1) - 1)}</td>
      <td data-label="Wholesale, ${settings.wholesaleMinKg} kg and above">${inrk(wholesalePerKg(g))}</td>
      <td><a class="arrow-link" href="${whatsappLink(`Hello Senvora Spices, please send me a wholesale quotation for green cardamom ${g.code} ${g.name}.\n\nQuantity (kg):\nCity / country:`)}" target="_blank" rel="noopener">Quote <span>↗</span></a></td>
    </tr>`).join('');
  const qa = (id) => { const g = grades.find((x) => x.id === id); return { g, retail: inrk(retailPerKg(g, 1) - 1), wh: inrk(wholesalePerKg(g)) }; };
  const q8 = qa('8mm'), q7 = qa('7mm'), q6 = qa('6mm');
  return `
  <section class="inner-hero compact">
    ${breadcrumbs(ctx, [{ name: 'Products', path: 'products/' }, { name: 'Price list' }])}
    <h1 class="page-title">Cardamom price <em>today.</em></h1>
    <p class="page-lede">Today’s green cardamom (elaichi, also written elachi) rate per kg, by size and grade, from Idukki, Kerala. ${priceBasis}</p>
  </section>
  <div class="content-wrap">
    <p class="quick-answer"><strong>Quick answer, ${priceUpdated}:</strong> green cardamom (elaichi) from Idukki is ${q8.retail} for 8 mm Extra Bold, ${q7.retail} for 7 mm Bold and ${q6.retail} for 6 mm in a 1 kg retail pack. Wholesale from ${settings.wholesaleMinKg} kg is ${q8.wh} (8 mm), ${q7.wh} (7 mm) and ${q6.wh} (6 mm). Prices follow the Spices Board auction and change often, so confirm on WhatsApp before you pay.</p>
    <div class="price-table-wrap">
      <table class="price-table">
        <thead><tr><th scope="col">Size and grade</th><th scope="col">Best for</th><th scope="col">Retail (1 kg pack)</th><th scope="col">Wholesale (${settings.wholesaleMinKg} kg and above)</th><th scope="col"><span class="sr-only">Quote</span></th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
    <p class="price-updated">Retail packs from 25 g to 10 kg get a small per-kg saving on larger packs. Prices change with the daily market. Delivery extra. Final price confirmed on WhatsApp.</p>
    <p class="price-updated">Want the market rate? See the <a href="${href(ctx, 'cardamom-price-today-in-idukki/')}">cardamom price today in Idukki</a>, with the latest auction average and highest lot.</p>
    <p class="shop-more"><a class="solid-button" href="${href(ctx, 'products/')}">Order retail packs <span aria-hidden="true">↗</span></a></p>
    <section>
      <h2 class="h2-small">Read before you buy</h2>
      <div class="chip-row"><a href="${href(ctx, 'journal/elaichi-price-today-kerala-auction-rate/')}">How to read the auction rate</a><a href="${href(ctx, 'journal/green-cardamom-price-per-kg-idukki/')}">What decides the price per kg</a><a href="${href(ctx, 'journal/which-cardamom-grade-should-i-buy/')}">Which grade should you buy?</a><a href="${href(ctx, 'journal/indian-cardamom-grades-agb-ageb-explained/')}">AGEB, AGB and AGS explained</a><a href="${href(ctx, 'journal/why-is-cardamom-so-expensive/')}">Why cardamom is expensive</a><a href="${href(ctx, 'products/tea-powder/')}">Tea powder</a><a href="${href(ctx, 'markets/')}">Gulf wholesale</a></div>
    </section>
    <section>
      <h2 class="h2-small">Frequently asked questions</h2>
      ${faqList(priceFaq, ctx)}
    </section>
  </div>`.replace(/\{link:([^|}]+)\|([^}]+)\}/g, (_, p, l) => `<a href="${href(ctx, p)}">${l}</a>`);
}

const dShort = (iso) => new Date(iso + 'T00:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const latestAuc = auctionHistory[0];
const idukkiNow = latestAuc ? `On ${dShort(latestAuc.date)} the Spices Board small cardamom auction averaged ${inr(Math.round(latestAuc.avg))} per kg, and the highest lot sold for ${inr(Math.round(latestAuc.max))} per kg.` : 'The Spices Board small cardamom auction rate is updated here every day.';
const idukkiTrend = (() => {
  const h = auctionHistory;
  if (h.length < 3) return '';
  const prev = h[1];
  const win = h.slice(1, 8);
  const base = win.reduce((t, x) => t + x.avg, 0) / win.length;
  const d1 = ((h[0].avg - prev.avg) / prev.avg) * 100;
  const d7 = ((h[0].avg - base) / base) * 100;
  const word = (v, up, down) => (Math.abs(v) < 0.05 ? 'unchanged' : `${Math.abs(v).toFixed(1)}% ${v > 0 ? up : down}`);
  return `The average is ${word(d1, 'higher', 'lower')} than the previous session on ${dShort(prev.date)}, and ${word(d7, 'above', 'below')} the average of the ${win.length} sessions before it.`;
})();
const idukkiFaq = [
  { q: 'What is the cardamom price today in Idukki?', a: `${idukkiNow} Graded retail pods cost more than the auction average. See the table below for our rate by size.` },
  { q: 'Is the cardamom price going up or down?', a: `${idukkiTrend} Auction rates move from session to session with supply and demand, so look at several sessions together, not one day.` },
  { q: 'Why does the cardamom price fall?', a: 'Auction prices usually ease when more cardamom reaches the auction than buyers want. Arrivals are higher in the harvest months, roughly August to December. Weaker demand, large stocks with traders and changes in export demand can also pull rates down. Check several sessions in the table above, not a single day.' },
  { q: 'Where is cardamom auctioned in Idukki?', a: 'The Spices Board runs an e-auction centre for small (green) cardamom at Puttady in Idukki, Kerala. A second centre works at Bodinayakanur in Theni, Tamil Nadu. See {link:journal/how-cardamom-auction-works-puttady-bodinayakanur/|how the auction works}.' },
  { q: 'Why is the shop price higher than the auction average?', a: 'The auction average is a wholesale reference for lots of mixed size. A shop price adds sorting by size, cleaning, food-grade packing, delivery and GST, and small packs carry more handling per gram.' },
  { q: 'What is the difference between the average and the highest price?', a: 'The average is the weighted price of everything sold that day. The highest is the single best lot, usually the boldest and greenest pods. Compare quotes against the average, not the highest.' },
  { q: 'Can I buy Idukki cardamom straight from the farm?', a: 'Yes. Our green cardamom comes from our own 5-acre farm at Muthanmudi, Idukki. Retail packs start at 25 g and wholesale from 25 kg. Message us on WhatsApp at +91 89395 35151.' },
];

function idukkiDatasetLd() {
  const h = auctionHistory;
  if (!h.length) return [];
  const first = h[h.length - 1].date;
  const last = h[0].date;
  return [{
    '@context': 'https://schema.org',
    '@type': 'Dataset',
    name: 'Idukki green cardamom auction prices (Spices Board e-auction), per kg',
    description: `Average and highest price per kg of small cardamom at the Spices Board e-auctions (Puttady, Idukki and Bodinayakanur, Theni), ${h.length} recent sessions, compiled by Senvora Spices. Updated daily.`,
    url: absUrl('cardamom-price-today-in-idukki/'),
    inLanguage: 'en',
    keywords: ['cardamom price today in Idukki', 'cardamom auction price', 'elaichi price per kg', 'Spices Board e-auction'],
    temporalCoverage: `${first}/${last}`,
    spatialCoverage: { '@type': 'Place', name: 'Idukki, Kerala, India' },
    creator: { '@type': 'Organization', name: 'Senvora Spices', url: absUrl('') },
    isBasedOn: 'https://indianspices.com/marketing/e-auction',
    dateModified: last,
    variableMeasured: [
      { '@type': 'PropertyValue', name: 'Average auction price', unitText: 'INR per kg' },
      { '@type': 'PropertyValue', name: 'Highest lot price', unitText: 'INR per kg' },
    ],
  }];
}

function idukkiPriceMain(ctx) {
  const inrk = (n) => inr(n) + ' / kg';
  const rows = auctionHistory.slice(0, 10).map((h) => `<tr><th scope="row">${dShort(h.date)}</th><td data-label="Average">${inrk(Math.round(h.avg))}</td><td data-label="Highest lot">${inrk(Math.round(h.max))}</td></tr>`).join('');
  const rate = grades.map((g) => `<tr><th scope="row"><strong>${g.code}</strong> ${g.name}<small>${g.size}</small></th><td data-label="Retail, 1 kg pack">${inrk(retailPerKg(g, 1) - 1)}</td><td data-label="Wholesale, ${settings.wholesaleMinKg} kg and above">${inrk(wholesalePerKg(g))}</td></tr>`).join('');
  return `
  <section class="inner-hero compact">
    ${breadcrumbs(ctx, [{ name: 'Cardamom price today in Idukki' }])}
    <h1 class="page-title">Cardamom price today <em>in Idukki.</em></h1>
    <p class="page-lede">The latest Spices Board auction rate for green cardamom (elaichi, also written elachi) in Idukki, Kerala, with the last ten sessions and our farm rate by size. Updated ${priceUpdated}.</p>
  </section>
  <div class="content-wrap">
    <p class="quick-answer"><strong>Quick answer:</strong> ${idukkiNow} ${idukkiTrend} That is the wholesale market rate. Pods graded by size and packed for sale cost more, as the table further down shows.</p>
    <h2 class="h2-small">Idukki auction results, last ten sessions</h2>
    <div class="price-table-wrap">
      <table class="price-table">
        <thead><tr><th scope="col">Auction date</th><th scope="col">Average price</th><th scope="col">Highest lot</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>
    <p class="price-updated">Source: Spices Board of India, small cardamom auction (Puttady, Idukki and Bodinayakanur, Theni). Prices are per kg and change with each session. Auctions are not held every day.</p>
    <h2 class="h2-small">Our Idukki farm rate by size</h2>
    <div class="price-table-wrap">
      <table class="price-table">
        <thead><tr><th scope="col">Size and grade</th><th scope="col">Retail (1 kg pack)</th><th scope="col">Wholesale (${settings.wholesaleMinKg} kg and above)</th></tr></thead>
        <tbody>${rate}</tbody>
      </table>
    </div>
    <p class="shop-more"><a class="solid-button" href="${href(ctx, 'products/green-cardamom-price-list/')}">Full price list <span aria-hidden="true">↗</span></a> <a class="text-button" href="${waHello}" target="_blank" rel="noopener">Ask for a quote on WhatsApp <span aria-hidden="true">↗</span></a></p>
    <section>
      <h2 class="h2-small">How to read these numbers</h2>
      <p>The average is the weighted price of everything sold in a session, and the highest lot is the best pods of the day. Quotes should be compared with the average. Read {link:journal/elaichi-price-today-kerala-auction-rate/|how to read the Kerala auction rate} and {link:journal/how-cardamom-auction-works-puttady-bodinayakanur/|how a cardamom auction works}.</p>
    </section>
    <section>
      <h2 class="h2-small">Frequently asked questions</h2>
      ${faqList(idukkiFaq, ctx)}
    </section>
  </div>`.replace(/\{link:([^|}]+)\|([^}]+)\}/g, (_, p, l) => `<a href="${href(ctx, p)}">${l}</a>`);
}

const priceFaq = [
  { q: 'How are your cardamom prices set?', a: 'Prices follow the daily Spices Board of India small cardamom auction, adjusted for grade, with our margin on top. They update every day.' },
  { q: 'What do AGEB, AGB and AGS mean?', a: 'They are Alleppey Green grades: Extra Bold, Bold and Superior. Larger, greener, more uniform pods sit in higher grades. See {link:journal/indian-cardamom-grades-agb-ageb-explained/|grades explained}.' },
  { q: 'What is the minimum for wholesale prices?', a: 'Wholesale prices apply from 25 kg. For export or larger quantities, message us on WhatsApp for a quotation.' },
  { q: 'What is the price of 1 kg of green cardamom today?', a: 'The table above shows today\u2019s retail rate per kg for each grade at a 1 kg pack, and the wholesale rate from 25 kg. It updates every day.' },
  { q: 'Why does the cardamom price change so often?', a: 'Cardamom is sold at regular Spices Board auctions, and the rate moves with how much arrives, how much buyers want and the quality of the lots. Demand tends to rise before festivals and the wedding season. See {link:journal/elaichi-price-today-kerala-auction-rate/|how to read the auction rate}.' },
  { q: 'How do I compare prices for 100 g, 250 g and 500 g packs?', a: 'Divide the pack price by the weight to get the price per kg. Smaller packs cost more per kg because packing and handling are spread over fewer grams. Compare packs of the same size and grade, and see the {link:products/|retail packs}.' },
  { q: 'Do you deliver, and how do I pay?', a: 'We send by tracked courier. Payment is in advance by UPI or bank transfer, and the delivery charge is confirmed on WhatsApp. Details are on our {link:shipping-and-returns/|shipping and returns} page.' },
  { q: 'Is the price final?', a: 'Prices are indicative and follow the market. We confirm the final price, availability and delivery on WhatsApp before you pay.' },
];

function productsIndexMain(ctx) {
  return `
  <section class="inner-hero compact">
    ${breadcrumbs(ctx, [{ name: 'Products' }])}
    <h1 class="page-title">Shop <em>Senvora Spices.</em></h1>
    <p class="page-lede">Add packs to your cart and place your order on WhatsApp. Green cardamom from Idukki, plus black pepper and tea powder.</p>
  </section>
  <div class="content-wrap">
    <div class="shop-grid">${shop.map((p) => orderPanel(ctx, p)).join('')}</div>
    <p class="price-updated">${priceBasis}</p>
    <section class="how-order" aria-label="How ordering works">
      <h2 class="h2-small">How ordering works</h2>
      <ol class="how-steps">
        <li><strong>Choose</strong><span>Pick the grade, weight and quantity.</span></li>
        <li><strong>Add to cart</strong><span>Add as many packs as you like, then open your cart.</span></li>
        <li><strong>Place order</strong><span>Add your name, city and PIN code, then tap Place Order. Your order message opens in WhatsApp, filled in for you.</span></li>
        <li><strong>Confirm</strong><span>We confirm price, availability, delivery and payment with you on WhatsApp.</span></li>
      </ol>
      <ul class="trust-row"><li>Direct from Idukki, Kerala</li><li>Size-wise daily prices</li><li>Sample on request</li></ul>
    </section>
    <p class="shop-more">Buying in bulk? <a href="${waHello}" target="_blank" rel="noopener">WhatsApp us</a> for wholesale quotes · <a href="${href(ctx, 'products/green-cardamom-price-list/')}">Cardamom price today</a> · <a href="${href(ctx, 'products/cardamom-seeds/')}">Cardamom seeds</a> · <a href="${href(ctx, 'request-a-sample/')}">Request a sample</a></p>
  </div>`;
}

const RETAIL_KG = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const packChips = () => `<ul class="pack-chips" aria-label="Retail pack sizes">${RETAIL_KG.map((n) => `<li>${n} kg</li>`).join('')}</ul>`;

export const greenFaq = [
  { q: 'What size is your green cardamom?', a: 'Size is specified in millimetres to suit your requirement, for example 6 mm, 7 mm or 8 mm and above, subject to availability. Tell us the size you need and we will confirm what is currently available and send a sample.' },
  { q: 'What is the minimum order quantity?', a: 'Minimum quantities are shared on enquiry because they depend on size, packing and shipping method. Send us your expected volume and we will respond with options.' },
  { q: 'How should whole green cardamom be stored?', a: 'Keep it sealed, in a cool, dry place away from direct sunlight and strong odours. Stored this way, whole pods keep their aroma far better than ground cardamom.' },
  { q: 'Is green cardamom the same as black cardamom?', a: 'No. They are different spices. Green cardamom is small, sweet and floral and is used in tea, coffee and sweets. Black cardamom is larger, smoky and used mainly in savoury cooking.' },
  { q: 'Which countries do you supply?', a: 'We supply buyers across India and importers in the UAE, Saudi Arabia, Qatar, Kuwait, Oman and Bahrain.' },
  { q: 'Can I get a sample before ordering?', a: 'Yes. Send your requirements on the sample request page and we will explain how a sample can reach you.' },
  { q: 'Do you sell retail packs?', a: 'Yes. Along with wholesale quantities, we offer retail packs from 1 kg up to 10 kg (1, 2, 3, 4, 5, 6, 7, 8, 9 and 10 kg). Tell us the pack size and quantity you need and we will send a quotation.' },
  { q: 'Where can I buy 8 mm green cardamom?', a: 'You can buy 8 mm bold green cardamom (AGEB grade) directly from Senvora Spices in Idukki, Kerala. Choose the size and a 1 kg to 10 kg pack in our shop and order on WhatsApp, or ask for a bulk quotation.' },
  { q: 'What is the price of 1 kg green cardamom today?', a: 'It changes every day with the Spices Board of India auction and depends on the grade. See today\u2019s retail and wholesale rate for each grade on our {link:products/green-cardamom-price-list/|price list}.' },
  { q: 'Is Idukki cardamom good quality?', a: 'Idukki is one of India\u2019s main cardamom-growing districts and is known for aromatic, well-coloured pods. Quality still depends on the lot, so check size, colour and aroma, or request a sample.' },
  { q: 'Do you show prices on the website?', a: 'Yes for retail packs from 25 g to 10 kg, which you can order on WhatsApp. Wholesale, export and delivery terms depend on size, quantity, packing and destination, so we quote those on request.' },
];

function productSpecPage(ctx, prod, { crumb, rows, faq, links }) {
  return `
  <section class="inner-hero compact">
    ${breadcrumbs(ctx, [{ name: 'Products', path: 'products/' }, { name: crumb }])}
    <h1 class="page-title">${prod.name}</h1>
  </section>
  <div class="content-wrap">
    <div class="shop-single">${orderPanel(ctx, prod, { link: false })}
      <aside class="side-card">
        <p class="eyebrow">At a glance</p>
        ${specTable(rows)}
      </aside>
    </div>
    <p class="price-updated">${prod.id === 'black-pepper' ? 'Prices follow the public market rate and can change.' : (prod.id === 'green-cardamom' ? priceBasis : `Prices updated ${priceUpdated}.`)}</p>
    <p class="shop-more">${links}</p>
    <section>
      <h2 class="h2-small">Frequently asked questions</h2>
      ${faqList(faq, ctx)}
    </section>
  </div>`.replace(/\{link:([^|}]+)\|([^}]+)\}/g, (_, p, l) => `<a href="${href(ctx, p)}">${l}</a>`);
}

const teaFaq = [
  { q: 'Do you sell tea powder in retail and wholesale?', a: 'Yes. Choose a retail pack above and add it to your cart, or message us for wholesale quantities.' },
  { q: 'Can I order tea powder with green cardamom?', a: 'Yes. Many customers order both for chai. See our {link:products/green-cardamom/|green cardamom}.' },
  { q: 'How do I order?', a: 'Pick the weight and quantity, tap Add to cart, then open your cart and tap Place Order. We confirm availability, delivery and payment on WhatsApp.' },
];

function teaMain(ctx) {
  return productSpecPage(ctx, shop[1], {
    crumb: 'Tea powder',
    rows: [['Product', 'Tea powder'], ['Retail packs', '250 g, 500 g, 1 kg'], ['Wholesale', 'On request'], ['Order', 'WhatsApp']],
    faq: teaFaq,
    links: 'Wholesale quantities? <a href="' + waHello + '" target="_blank" rel="noopener">WhatsApp us</a> · {link:journal/how-to-make-strong-masala-chai-tea-powder-cardamom/|how to make strong masala chai} · {link:journal/ctc-tea-powder-how-to-choose-and-store/|CTC tea powder: how to choose and store} · {link:products/|All products}',
  });
}

const pepperFaq = [
  { q: 'Where does your black pepper come from?', a: 'Our black pepper is sourced from Kerala, India, and packed by Senvora Spices. Our green cardamom is grown on our own farm in Idukki.' },
  { q: 'Do you sell whole peppercorns or ground pepper?', a: 'We sell whole black peppercorns. Whole pepper keeps its aroma and heat far longer than ready-ground powder, so grind it fresh when you cook.' },
  { q: 'Which pack sizes are available?', a: '100 g, 250 g, 500 g and 1 kg pouches. Message us on WhatsApp for larger quantities.' },
  { q: 'Can I order pepper together with cardamom?', a: 'Yes. Add both to your cart and place one order. See our {link:products/green-cardamom/|green cardamom}.' },
  { q: 'How do I order?', a: 'Pick the weight and quantity, tap Add to cart, then open your cart and tap Place Order. We confirm availability, delivery and payment on WhatsApp.' },
];

function pepperMain(ctx) {
  return productSpecPage(ctx, shop[2], {
    crumb: 'Black pepper',
    rows: [['Product', 'Whole black peppercorns'], ['Sourced from', 'Kerala, India'], ['Retail packs', '100 g, 250 g, 500 g, 1 kg'], ['Wholesale', 'On request'], ['Order', 'Cart, then WhatsApp']],
    faq: pepperFaq,
    links: 'Wholesale quantities? <a href="' + waHello + '" target="_blank" rel="noopener">WhatsApp us</a> · {link:journal/black-pepper-price-per-kg-india-what-decides-it/|what decides pepper price} · {link:journal/whole-vs-ground-black-pepper-how-to-buy-and-store/|whole vs ground pepper} · {link:products/|All products}',
  });
}

function greenMain(ctx) {
  return productSpecPage(ctx, shop[0], {
    crumb: 'Whole green cardamom',
    rows: [
      ['Product', 'Whole green cardamom (elaichi)'], ['Origin', 'Idukki, Kerala, India'], ['Form', 'Whole dried pods'],
      ['Sizes', '8 mm, 7 mm, 6 mm, 5 mm, rejects'], ['Retail packs', '25 g to 10 kg'], ['Wholesale', '25 kg and above, see price list'], ['Samples', 'Available on request'],
    ],
    faq: greenFaq,
    links: '{link:products/green-cardamom-price-list/|Grade-wise price list} · {link:green-cardamom-guide/|buyer’s guide} · {link:journal/indian-cardamom-grades-agb-ageb-explained/|grades} · {link:journal/how-to-store-green-cardamom-keep-aroma/|storage} · {link:india/bulk-cardamom-wholesale/|bulk and wholesale}',
  });
}

const seedsFaq = [
  { q: 'Why choose whole pods over seeds?', a: 'Seeds can lose aroma faster once they leave the pod, and whole pods are easier to inspect. Many buyers therefore prefer whole green cardamom. Seeds suit applications where pods are not needed.' },
  { q: 'Is the seed product always available?', a: 'Availability and specification are confirmed on enquiry. Send us your requirements and we will tell you what we can offer.' },
];

function seedsMain(ctx) {
  return `
  ${pageHero(ctx, {
    kicker: 'Product',
    h1: 'Cardamom<br /><em>seeds.</em>',
    lede: 'Selected cardamom seeds for aroma-led food and beverage applications.',
    crumbs: [{ name: 'Products', path: 'products/' }, { name: 'Cardamom seeds' }],
  })}
  <div class="content-wrap two-col">
    <div>
      <section class="prose">
        <h2>Overview</h2>
        <p>Cardamom seeds are the small, dark seeds found inside the pod. They carry most of the aroma and are used where whole pods are not practical, for example in some spice blends, bakery recipes and beverage mixes.</p>
        <p>If you are not sure which form suits you, we are glad to talk it through. Many buyers who make coffee blends choose {link:products/green-cardamom/|whole green cardamom} instead, because the pod helps protect the aroma.</p>
        <h2>Seeds or whole pods?</h2>
        <p>Whole pods protect the seeds, so aroma lasts longer in storage, and size and colour are easy to check by eye. Seeds save the step of removing the husk, which suits blenders who want only the kernel. Because seeds lose fragrance faster once out of the pod, they are best bought in quantities you can use within a reasonable time. Our note on {link:journal/cardamom-pods-vs-seeds-vs-powder/|pods vs seeds vs powder} compares the forms in more detail.</p>
        <h2>Where cardamom seeds are used</h2>
        <p>Seeds are used in spice and masala blends, bakery and sweet recipes, beverage mixes, rice and meat dishes, and in coffee and tea preparations where the husk is not wanted. Aroma, cleanliness and dryness matter most, so tell us how you will use them and we can advise on the right form.</p>
        <h2>Seeds, pods and powder at a glance</h2>
        <div class="cmp-wrap"><table class="cmp-table"><thead><tr><th>Form</th><th>Aroma in storage</th><th>Easy to inspect</th><th>Best for</th></tr></thead><tbody>
          <tr><td>Whole pods</td><td>Longest, the husk protects the seeds</td><td>Yes, size and colour show at a glance</td><td>Chai, coffee blends, gifting, resale</td></tr>
          <tr><td>Seeds</td><td>Shorter once out of the pod</td><td>Less, check dryness and cleanliness</td><td>Blends, bakery, mixes where husk is not wanted</td></tr>
          <tr><td>Ground</td><td>Shortest, fades quickly</td><td>No</td><td>Immediate use only</td></tr>
        </tbody></table></div>
        <h2>What to tell us when you enquire</h2>
        <ul><li>What you will make with the seeds, such as a masala blend, a bakery recipe or a beverage mix.</li><li>How much you need, and whether it is a one-time or regular order.</li><li>Where it needs to be delivered, in India or abroad.</li><li>Any packing size you prefer. See {link:shipping-and-returns/|shipping and returns} for how we send, and {link:export/|our export process} for overseas orders.</li></ul>
        <h2>Origin: Idukki, Kerala</h2>
        <p>Our cardamom comes from Idukki in the Western Ghats, a cool, humid, shaded region long known for green cardamom. You can read more in our {link:green-cardamom-guide/|complete green cardamom guide} and in why {link:journal/why-idukki-cardamom-has-a-character-of-its-own/|Idukki cardamom has a character of its own}.</p>
        <h2>Storage and handling</h2>
        <p>Keep seeds in a sealed, airtight container in a cool, dry place away from sunlight and strong odours. See {link:journal/how-to-store-green-cardamom-keep-aroma/|how to store green cardamom} and {link:journal/how-long-does-green-cardamom-last/|how long it lasts}.</p>
        <h2>Specifying seeds</h2>
        <p>Tell us your application, expected quantity and packing needs, and we will confirm availability and specification. We quote on request because price depends on quantity, packing and destination, and samples are available before you order.</p>
      </section>
    </div>
    <aside class="side-card">
      <p class="eyebrow">At a glance</p>
      ${specTable([
        ['Product', 'Cardamom seeds'],
        ['Origin', 'Idukki, Kerala, India'],
        ['Use', 'Aroma-led food and beverage applications'],
        ['Availability', 'Confirmed on enquiry'],
        ['Samples', 'Available on request'],
      ])}
      <a class="solid-button full" href="${href(ctx, 'request-a-sample/')}">Request a sample <span aria-hidden="true">↗</span></a>
    </aside>
  </div>
  <div class="content-wrap"><section><h2 class="h2-small">Frequently asked questions</h2>${faqList(seedsFaq, ctx)}</section></div>
  ${ctaBand(ctx, { kicker: 'Next step', title: 'Tell us what you are making.', primary: { label: 'Request a sample', path: 'request-a-sample/' }, secondary: { label: 'Chat on WhatsApp', path: waHello, external: true } })}`
    .replace(/\{link:([^|}]+)\|([^}]+)\}/g, (_, p, l) => `<a href="${href(ctx, p)}">${l}</a>`);
}

function marketsIndexMain(ctx) {
  return `
  ${pageHero(ctx, {
    kicker: 'Markets',
    h1: 'From Idukki<br /><em>to Gulf kitchens.</em>',
    lede: 'Senvora Spices welcomes importers, wholesalers and food businesses across the Gulf. Choose your market to see what matters there.',
    crumbs: [{ name: 'Markets' }],
  })}
  <div class="content-wrap">
    <div class="card-grid three">
      ${markets.map((m, i) => `
      <a class="info-card link-card" href="${href(ctx, `markets/${m.slug}/`)}">
        <span class="card-index">${String(i + 1).padStart(2, '0')}</span>
        <h2>${m.name}</h2>
        <p>${esc(m.lede)}</p>
        <span class="arrow-link">View market <span>↗</span></span>
      </a>`).join('')}
    </div>
    <section>
      <h2 class="h2-small">Read in Arabic</h2>
      <div class="chip-row"><a href="${href(ctx, 'ar/')}" hreflang="ar" lang="ar">الصفحة الرئيسية</a><a href="${href(ctx, 'ar/green-cardamom-guide/')}" hreflang="ar" lang="ar">دليل الهيل الأخضر</a>${markets.filter((m) => Object.hasOwn(marketsAr, m.slug)).map((m) => `<a href="${href(ctx, `ar/markets/${m.slug}/`)}" hreflang="ar" lang="ar">${m.ar}</a>`).join('')}</div>
    </section>
    <section class="prose">
      <h2>Why the Gulf</h2>
      <p>Across the Arabian Peninsula, cardamom is part of daily hospitality, from the cup of Arabic coffee offered to every guest to the sweets served at celebrations. That steady, culture-driven demand makes the region one of the world’s most important markets for green cardamom, and aroma is what buyers care about most.</p>
      <h2>Buyers from elsewhere</h2>
      <p>We focus on the Gulf, but we are glad to hear from importers in other countries too. {link:contact/|Contact us} with your requirements and we will tell you what is possible.</p>
    </section>
  </div>
  ${ctaBand(ctx, { kicker: 'Start here', title: 'Request a sample for your market.', primary: { label: 'Request a sample', path: 'request-a-sample/' }, secondary: { label: 'Chat on WhatsApp', path: waHello, external: true } })}`
    .replace(/\{link:([^|}]+)\|([^}]+)\}/g, (_, p, l) => `<a href="${href(ctx, p)}">${l}</a>`);
}

const regionalLinks = [
  { path: 'india/chennai/', label: 'Tamil Nadu (Chennai)' },
  { path: 'india/bengaluru/', label: 'Karnataka (Bengaluru)' },
  { path: 'india/hyderabad/', label: 'Telangana (Hyderabad)' },
  { path: 'india/north-india/', label: 'Delhi and North India' },
];

function indiaMain(ctx, d) {
  return `
  ${pageHero(ctx, { kicker: d.kicker, h1: d.h1, lede: d.lede, crumbs: d.crumbs || (d.path === 'india/' ? [{ name: 'India' }] : [{ name: 'India', path: 'india/' }, { name: d.crumbName }]) })}
  <div class="content-wrap two-col">
    <div>
      <section class="prose">${d.sections.map((x) => `<h2>${esc(x.h)}</h2>${x.p.map((t) => `<p>${inline(t, ctx)}</p>`).join('')}`).join('')}</section>
      <section><h2 class="h2-small">${esc(d.faqTitle || 'Questions from Indian buyers')}</h2>${faqList(d.faq, ctx)}</section>
      ${regionalLinks.some((r) => r.path === d.path) ? `<section><h2 class="h2-small">Other regions in India</h2><div class="chip-row"><a href="${href(ctx, 'india/')}">All India</a>${regionalLinks.filter((r) => r.path !== d.path).map((r) => `<a href="${href(ctx, r.path)}">${r.label}</a>`).join('')}</div></section>` : ''}
    </div>
    <aside class="side-card">
      <p class="eyebrow">At a glance</p>
      ${specTable(d.glance)}
      <a class="solid-button full" href="${href(ctx, 'request-a-sample/')}">Request a sample <span aria-hidden="true">↗</span></a>
      <a class="outline-button full" href="${waHello}" target="_blank" rel="noopener" data-track="whatsapp">Chat on WhatsApp <span aria-hidden="true">↗</span></a>
    </aside>
  </div>
  ${ctaBand(ctx, { kicker: d.cta?.kicker || 'India', title: d.cta?.title || 'Buying cardamom in India? Let’s talk.', text: d.cta?.text || 'Send your requirements and we will reply with options and a sample.', primary: { label: 'Request a sample', path: 'request-a-sample/' }, secondary: { label: 'Contact us', path: 'contact/' } })}`;
}

function marketMain(ctx, m) {
  const others = markets.filter((x) => x.slug !== m.slug);
  return `
  ${pageHero(ctx, {
    kicker: `Market · ${m.name}`,
    h1: m.h1,
    lede: m.lede,
    crumbs: [{ name: 'Markets', path: 'markets/' }, { name: m.name }],
  })}
  <div class="content-wrap two-col">
    <div>
      <section class="prose">
        ${m.sections.map((s) => `<h2>${esc(s.h)}</h2>${s.p.map((p) => `<p>${inline(p, ctx)}</p>`).join('')}`).join('')}
      </section>
      <section>
        <h2 class="h2-small">Questions from ${esc(m.short)} buyers</h2>
        ${faqList(m.faq, ctx)}
      </section>
    </div>
    <aside class="side-card">
      <p class="eyebrow">At a glance</p>
      ${specTable([
        ['Market', m.name],
        ['Key areas', m.focus],
        ['Main ports', m.ports],
        ['Product', 'Whole green cardamom from Idukki, Kerala'],
        ['Delivery terms', 'FOB, CFR or CIF on discussion'],
      ])}
      <a class="solid-button full" href="${href(ctx, 'request-a-sample/')}">Request a sample <span aria-hidden="true">↗</span></a>
      <a class="outline-button full" href="${waHello}" target="_blank" rel="noopener" data-track="whatsapp">Chat on WhatsApp <span aria-hidden="true">↗</span></a>
    </aside>
  </div>
  <div class="content-wrap">
    <section>
      <h2 class="h2-small">Other markets</h2>
      <div class="chip-row">${others.map((x) => `<a href="${href(ctx, `markets/${x.slug}/`)}">${x.name}</a>`).join('')}</div>
      <p class="related-line">Also read: <a href="${href(ctx, 'journal/cardamom-in-arabic-coffee/')}">cardamom in Arabic coffee</a> · <a href="${href(ctx, 'journal/how-to-import-cardamom-from-india/')}">how to import cardamom from India</a> · <a href="${href(ctx, 'export/')}">our export process</a></p>
    </section>
  </div>
  ${ctaBand(ctx, { kicker: m.short, title: `Supplying ${m.short}? Let’s talk.`, text: 'Send your requirements and we will reply with next steps and a sample.', primary: { label: 'Request a sample', path: 'request-a-sample/' }, secondary: { label: 'Contact us', path: 'contact/' } })}`;
}

function exportMain(ctx) {
  const steps = [
    { h: 'Tell us what you need', p: 'Share the size or grade, colour, aroma, quantity, packing and destination. A short message is enough to begin.' },
    { h: 'Approve a sample', p: 'We send a sample so you can compare it with your specification. Agree what it represents before anything is committed.' },
    { h: 'Receive a quotation', p: 'We respond with a quotation based on size, quantity, packing, destination and delivery terms.' },
    { h: 'Confirm the order', p: 'Agree the quantity, packing, delivery terms and timing, including any seasonal peak you are planning for.' },
    { h: 'Packing and documents', p: 'We prepare and pack your cardamom and arrange the shipping documents your destination needs, working with your clearing agent.' },
    { h: 'Shipment and delivery', p: 'Your cardamom travels to the agreed port, usually by sea, with air freight available for small or urgent lots.' },
  ];
  return `
  ${pageHero(ctx, {
    kicker: 'Export process',
    h1: 'From first message<br /><em>to your port.</em>',
    lede: 'A clear, step-by-step way of working, so importers know what happens next at every stage.',
    crumbs: [{ name: 'Export process' }],
  })}
  <div class="content-wrap">
    ${stepsList(steps)}
    <section class="prose">
      <h2>Delivery terms we can discuss</h2>
      ${specTable([
        ['FOB (Free on Board)', 'We deliver the goods to the vessel at the Indian port. You arrange and pay for freight and insurance.'],
        ['CFR (Cost and Freight)', 'We pay the sea freight to your destination port. You arrange insurance and import clearance.'],
        ['CIF (Cost, Insurance and Freight)', 'As CFR, with marine insurance arranged to the destination port.'],
      ])}
      <h2>Documents</h2>
      <p>Shipments typically involve a commercial invoice, a packing list, a bill of lading or airway bill and a certificate of origin, plus any other certificates your destination requires. Rules differ by country and can change, so we confirm the exact list with you and your clearing agent for each order.</p>
      <h2>Packing</h2>
      <p>Cardamom is packed in food-grade packaging. We agree the packing size with you based on your storage, turnover and market.</p>
      <h2>Prices</h2>
      <p>Retail pack prices are shown on the {link:products/|Products page}. Wholesale and export prices depend on size, quantity, packing, destination and delivery terms, so we quote those on request.</p>
      <h2>Questions?</h2>
      <p>See the {link:faq/|frequently asked questions} or {link:contact/|contact us}. Buyers in the Gulf can also read our pages for the {link:markets/uae/|UAE}, {link:markets/saudi-arabia/|Saudi Arabia} and {link:markets/qatar/|Qatar}.</p>
    </section>
  </div>
  ${ctaBand(ctx, { kicker: 'Step one', title: 'Send us your requirements.', primary: { label: 'Request a sample', path: 'request-a-sample/' }, secondary: { label: 'Chat on WhatsApp', path: waHello, external: true } })}`
    .replace(/\{link:([^|}]+)\|([^}]+)\}/g, (_, p, l) => `<a href="${href(ctx, p)}">${l}</a>`);
}

export const generalFaq = [
  { q: 'Where does your cardamom come from?', a: 'Our green cardamom comes from Idukki, Kerala, in the Western Ghats of southern India, and is grown on our own farm.' },
  { q: 'Which products do you supply?', a: 'Our main product is whole green cardamom. Cardamom seeds are available on enquiry. See the {link:products/|products page}.' },
  { q: 'Which countries do you supply?', a: 'India is one of our main markets (see {link:india/|buying cardamom in India}). We also supply importers in the Gulf: the {link:markets/uae/|UAE}, {link:markets/saudi-arabia/|Saudi Arabia}, {link:markets/qatar/|Qatar}, {link:markets/kuwait/|Kuwait}, {link:markets/oman/|Oman} and {link:markets/bahrain/|Bahrain}. Buyers from other countries are welcome to enquire.' },
  { q: 'Can I get a sample before ordering?', a: 'Yes. Samples are available on request. Use the {link:request-a-sample/|sample request page} and tell us your requirements and destination.' },
  { q: 'What is your minimum order quantity?', a: 'Minimum quantities depend on size, packing and shipping method and are shared on enquiry. Tell us the volume you are considering and we will respond with options.' },
  { q: 'Do you publish prices?', a: 'Yes, for retail packs from 25 g to 10 kg: see the {link:products/|Products page} and order on WhatsApp. Wholesale and export prices depend on size, quantity, packing, destination and delivery terms, so we quote those on request.' },
  { q: 'Which delivery terms do you offer?', a: 'We are happy to discuss FOB, CFR and CIF. Read more on the {link:export/|export process page}.' },
  { q: 'Which documents come with a shipment?', a: 'Typically a commercial invoice, packing list, bill of lading or airway bill and certificate of origin, plus any certificates your destination requires. We confirm the exact list with you for each order.' },
  { q: 'How should I store green cardamom?', a: 'Keep it sealed, in a cool, dry place, away from direct sunlight and strong odours.' },
  { q: 'Why is cardamom expensive?', a: 'It is grown in shaded hills and picked by hand in several rounds, then carefully dried and sorted. Prices also move with crop size, grade and demand. Read {link:journal/why-is-cardamom-so-expensive/|why cardamom is so expensive}.' },
  { q: 'What is the difference between green and black cardamom?', a: 'Green cardamom is small, light and sweetly aromatic, and is used in coffee, tea, sweets and rice. Black cardamom is larger, dried over smoke and has a smoky flavour. See {link:journal/green-vs-black-cardamom-differences/|green vs black cardamom}.' },
  { q: 'Are cardamom pods, seeds and powder the same?', a: 'They come from the same spice, but whole pods keep aroma longest while seeds and powder fade faster. See {link:journal/cardamom-pods-vs-seeds-vs-powder/|pods vs seeds vs powder}.' },
  { q: 'How long does green cardamom last?', a: 'Whole pods stored sealed in a cool, dry place keep their aroma for many months. See {link:journal/how-long-does-green-cardamom-last/|how long green cardamom lasts}.' },
  { q: 'When is cardamom harvested in Kerala?', a: 'Pods are picked by hand in rounds over several months, mainly in the later part of the year. See {link:journal/cardamom-harvest-season-kerala/|the Kerala harvest season}.' },
  { q: 'What is elaichi?', a: 'Elaichi is the Hindi and Urdu name for cardamom. Senvora Spices supplies whole green elaichi from Idukki, Kerala. Read the {link:green-cardamom-guide/|complete guide}.' },
  { q: 'How can I check cardamom quality at home?', a: 'Check colour, size, dryness, cleanliness, aroma and the seeds inside. See {link:journal/how-to-check-cardamom-quality-at-home/|6 simple quality tests}.' },
  { q: 'What is cardamom called in Malayalam and Arabic?', a: 'It is elakka in Malayalam, elaichi in Hindi and hail (هيل) in Arabic. See {link:journal/cardamom-names-elaichi-elakka-hail/|cardamom names in other languages}.' },
  { q: 'How do I place an order?', a: 'Send us your requirements, approve a sample, receive a quotation and confirm the order. The full process is on the {link:export/|export process page}.' },
];


const shippingFaq = [
  { q: 'Do you offer cash on delivery?', a: 'No. We take advance payment only, by UPI or bank transfer, and confirm the details on WhatsApp when you order.' },
  { q: 'Can I return the spices?', a: 'These are food products, so we cannot accept returns or exchanges once the parcel is delivered. If your parcel arrives damaged or wrong, tell us on WhatsApp within 24 hours with a photo and we will make it right.' },
  { q: 'How long does delivery take?', a: 'We pack your order with care and send it by a tracked courier. The dispatch date, courier and delivery charge are confirmed on WhatsApp before you pay.' },
  { q: 'Will I get a bill?', a: 'Yes, we send a bill with your order.' },
  { q: 'Do you ship outside India?', a: 'Retail orders ship within India. For export we currently quote the Gulf countries (UAE, Saudi Arabia, Qatar, Kuwait, Oman and Bahrain) on request. For any other country, message us on WhatsApp with your quantity and we will tell you if we can supply.' },
  { q: 'Do you replace or refund a damaged parcel?', a: 'Yes. If a parcel arrives damaged or wrong, send us a photo on WhatsApp within 24 hours. We will send a replacement, or refund you if the item cannot be replaced.' },
];

function shippingMain(ctx) {
  return `
  ${pageHero(ctx, {
    kicker: 'Orders and delivery',
    h1: 'Shipping, payment<br /><em>and returns.</em>',
    lede: 'How ordering from Senvora Spices works, in plain words.',
    crumbs: [{ name: 'Shipping and returns' }],
  })}
  <div class="content-wrap narrow">
    <h2>How to order</h2>
    <p>Add your pack to the cart and send the order to us on WhatsApp. We confirm availability, the delivery charge and the dispatch date with you before you pay.</p>
    <h2>Payment</h2>
    <p>We take advance payment by UPI or bank transfer. We start packing once payment is received. Cash on delivery is not available. We send a bill with every order.</p>
    <h2>Delivery</h2>
    <p>We send orders within India by a tracked courier and share the tracking details with you. The delivery charge depends on your location and the weight of the parcel, and we confirm it on WhatsApp before you pay. Delivery time depends on your pin code and the courier.</p>
    <h2>Returns and replacements</h2>
    <p>Our products are food, packed for your order, so we cannot accept returns or exchanges after delivery. If your parcel arrives damaged or you receive the wrong item, please message us on WhatsApp within 24 hours with a clear photo of the parcel and the product. We will review it quickly and make it right.</p>
    <h2>Wholesale and export orders</h2>
    <p>Wholesale quantities and Gulf export orders follow terms we agree with you in writing, including price basis, packing, payment and shipping. See our {link:export/|export process}.</p>
    <h2>Questions</h2>
    <p>Message us on <a href="${waHello}" target="_blank" rel="noopener">WhatsApp</a> or write to <a href="mailto:${site.email}">${site.email}</a>. More answers are in our {link:faq/|general FAQ}.</p>
    ${faqList(shippingFaq, ctx)}
  </div>`.replace(/\{link:([^|}]+)\|([^}]+)\}/g, (_, p, l) => `<a href="${href(ctx, p)}">${l}</a>`);
}

function faqMain(ctx) {
  return `
  ${pageHero(ctx, {
    kicker: 'FAQ',
    h1: 'Frequently asked<br /><em>questions.</em>',
    lede: 'Quick answers for importers and buyers. If yours is not here, just ask.',
    crumbs: [{ name: 'FAQ' }],
  })}
  <div class="content-wrap narrow">${faqList(generalFaq, ctx)}</div>
  ${ctaBand(ctx, { kicker: 'Still wondering?', title: 'Ask us directly.', primary: { label: 'Contact us', path: 'contact/' }, secondary: { label: 'Chat on WhatsApp', path: waHello, external: true } })}`;
}

function contactMain(ctx) {
  return `
  ${pageHero(ctx, {
    kicker: 'Contact',
    h1: 'A better conversation<br /><em>starts with one pod.</em>',
    lede: 'Tell us what you are looking for and where you are sourcing from. We will reply with next steps.',
    crumbs: [{ name: 'Contact' }],
  })}
  <div class="content-wrap two-col wide-form">
    <aside class="side-card">
      <p class="eyebrow">Reach us</p>
      ${contactDetails(ctx)}
      <a class="solid-button full" href="${waHello}" target="_blank" rel="noopener" data-track="whatsapp">Chat on WhatsApp <span aria-hidden="true">↗</span></a>
    </aside>
    <div id="enquiry" class="form-card">
      <h2 class="h2-small">Send us your requirements</h2>
      ${enquiryForm(ctx, { light: true })}
    </div>
  </div>`;
}

function sampleMain(ctx) {
  const steps = [
    { h: 'Send your requirements', p: 'Product, size or grade, approximate quantity, packing and your destination.' },
    { h: 'We confirm availability', p: 'We check what we can offer against your specification and reply with next steps.' },
    { h: 'Review your sample', p: 'Compare the sample with your specification, then tell us how to proceed with a quotation.' },
  ];
  return `
  ${pageHero(ctx, {
    kicker: 'Request a sample',
    h1: 'See it, smell it,<br /><em>then decide.</em>',
    lede: 'Tell us what you need and we will arrange a cardamom sample for your approval.',
    crumbs: [{ name: 'Request a sample' }],
  })}
  <div class="content-wrap two-col wide-form">
    <div>
      <section class="prose">
        <h2>How it works</h2>
      </section>
      ${stepsList(steps)}
      <section class="prose">
        <h2>What to include</h2>
        <p>The more you tell us, the better we can match your needs: the size in millimetres, how you will use the cardamom, your expected quantity, packing preference, destination country and port, and the delivery address for the sample.</p>
        <p>Not sure of the details? Just describe your business, and we will help you specify. You can also read our {link:journal/green-cardamom-sizes-explained/|guide to green cardamom sizes}.</p>
      </section>
    </div>
    <div id="enquiry" class="form-card">
      <h2 class="h2-small">Your sample request</h2>
      ${enquiryForm(ctx, { light: true, variant: 'sample' })}
    </div>
  </div>`
    .replace(/\{link:([^|}]+)\|([^}]+)\}/g, (_, p, l) => `<a href="${href(ctx, p)}">${l}</a>`);
}

function journalIndexMain(ctx) {
  return `
  ${pageHero(ctx, {
    kicker: 'The journal',
    h1: 'Notes from<br /><em>the spice trail.</em>',
    lede: 'Short, practical reads on Idukki cardamom, quality and the conversations behind international spice trade.',
    crumbs: [{ name: 'Journal' }],
  })}
  <div class="content-wrap">
    <div class="journal-list">
      ${articles.map((a, i) => `
      <a class="journal-row" href="${href(ctx, `journal/${a.slug}/`)}">
        <span class="journal-row-num">${String(i + 1).padStart(2, '0')}</span>
        <span class="journal-row-body"><span class="journal-meta">${a.tag} · ${a.readTime}</span><strong>${a.title}</strong><span>${esc(a.summary)}</span></span>
        <span class="journal-row-arrow" aria-hidden="true">↗</span>
      </a>`).join('')}
    </div>
  </div>`;
}

function articleMain(ctx, a) {
  // Rotating related guides: each article links to the next two in its own topic (wrapping round) plus the next one overall,
  // so every article receives the same number of internal links and older pages are not starved by newer ones.
  const sameTag = articles.filter((x) => x.tag === a.tag);
  const nextIn = (list, from) => { const i = list.findIndex((x) => x.slug === from.slug); return list.slice(i + 1).concat(list.slice(0, i)); };
  const related = [];
  for (const x of [...nextIn(sameTag, a).slice(0, 2), ...nextIn(articles, a)]) if (!related.includes(x) && related.length < 3) related.push(x);
  return `
  <article>
  ${pageHero(ctx, {
    kicker: `${a.meta} · ${a.readTime}`,
    h1: esc(a.title),
    lede: esc(a.summary),
    crumbs: [{ name: 'Journal', path: 'journal/' }, { name: esc(a.title) }],
  })}
  <div class="content-wrap narrow article-body"><p class="byline">By <strong>${esc(site.author.name)}</strong>, ${esc(site.author.title)} · Idukki, Kerala · <a href="${href(ctx, 'about/')}">About us</a></p>${articleBody(a.body, ctx)}</div>
  </article>
  <div class="content-wrap">
    ${a.faq ? `<section><h2 class="h2-small">Quick answers</h2>${faqList(a.faq, ctx)}</section>` : ''}
    <section>
      <h2 class="h2-small">Keep reading</h2>
      <div class="journal-list compact">
        ${related.map((r) => `<a class="journal-row" href="${href(ctx, `journal/${r.slug}/`)}"><span class="journal-row-body"><span class="journal-meta">${r.tag} · ${r.readTime}</span><strong>${r.title}</strong></span><span class="journal-row-arrow" aria-hidden="true">↗</span></a>`).join('')}
      </div>
      <div class="chip-row"><a href="${href(ctx, 'products/green-cardamom-price-list/')}">Cardamom price today</a><a href="${href(ctx, 'products/')}">Shop retail packs</a><a href="${href(ctx, 'products/cardamom-seeds/')}">Cardamom seeds</a><a href="${href(ctx, 'markets/')}">Gulf markets</a></div>
    </section>
  </div>
  ${ctaBand(ctx, { kicker: 'Talk to Senvora Spices', title: 'Have questions about Idukki cardamom?', primary: { label: 'Request a sample', path: 'request-a-sample/' }, secondary: { label: 'Chat on WhatsApp', path: waHello, external: true } })}`;
}

function notFoundMain(ctx) {
  return `
  ${pageHero(ctx, { kicker: '404', h1: 'This page has<br /><em>wandered off.</em>', lede: 'The page you are looking for is not here. Try one of these instead.' })}
  <div class="content-wrap">
    <div class="chip-row">
      <a href="${href(ctx, '')}">Home</a><a href="${href(ctx, 'products/')}">Products</a><a href="${href(ctx, 'markets/')}">Markets</a><a href="${href(ctx, 'export/')}">Export process</a><a href="${href(ctx, 'journal/')}">Journal</a><a href="${href(ctx, 'contact/')}">Contact</a>
    </div>
  </div>`;
}

/* =========================================================
   Page registry
   ========================================================= */
export function englishPages() {
  const pages = [];
  const add = (p) => pages.push({ lang: 'en', ...p });

  add({
    path: '',
    preloadMobile: 'assets/m/hero-m2.webp',
    preloadSet: { media: '(min-width: 721px)', srcset: ['assets/range-banner-640.webp 640w', 'assets/range-banner-900.webp 900w', 'assets/range-banner-1672.webp 1400w'], sizes: '(max-width: 1400px) 100vw, 1400px' },
    title: 'Buy Cardamom (Elaichi) Online, Idukki',
    description: 'Buy cardamom (elaichi) direct from our Idukki farm: 8, 7 and 6 mm green pods, 1 to 10 kg packs, bulk wholesale. Live prices, India and Gulf.',
    bodyClass: 'is-home',
    alternates: { en: '', ar: 'ar/' }, alt: 'ar/',
    jsonld: () => [organizationLd(), websiteLd()],
    faq: homeFaq,
    render: homeMain,
  });
  add({ path: 'about/', title: 'About Senvora Spices Idukki, Kerala', description: 'Senvora Spices (Idukki, Kerala) supplies premium green cardamom from Pallivasal, Idukki to buyers in India and the Gulf. Our story, values and how we work.', crumbs: [{ name: 'About' }], faq: aboutFaq, render: aboutMain });
  add({ path: 'cart/', title: 'Your Cart', description: 'Review your Senvora Spices cart and place your cardamom order.', noindex: true, bodyClass: 'on-page is-cart', render: cartMain });
  add({ path: 'products/', title: 'Shop Green Cardamom: 25 g to 10 kg Packs, Idukki', description: 'Shop green cardamom (elaichi) from Idukki, Kerala. Choose 8 mm, 7 mm or 6 mm pods and a 25 g to 10 kg pack, then order on WhatsApp. Bulk wholesale available.', crumbs: [{ name: 'Products' }], jsonld: shopLd, render: productsIndexMain });
  add({
    path: 'products/green-cardamom/', title: 'Green Cardamom Grades and Specification',
    description: 'Whole green cardamom (elaichi) from Idukki, Kerala: 8 mm bold, 7 mm and small pods. Retail packs, bulk wholesale and Gulf supply. Specification, uses and FAQs.',
    alternates: { en: 'products/green-cardamom/', ar: 'ar/green-cardamom/' }, alt: 'ar/green-cardamom/',
    jsonld: () => productLd(shop[0], 'products/green-cardamom/', 'Senvora green cardamom (elaichi), whole pods, Idukki', 'Whole green cardamom pods from Idukki, Kerala, in 8 mm, 7 mm and 6 mm sizes and 25 g to 10 kg packs.', 'assets/packs/cardamom-50g-v2.webp'),
    crumbs: [{ name: 'Products', path: 'products/' }, { name: 'Whole green cardamom' }], faq: greenFaq,
    product: { name: 'Whole green cardamom', description: 'Whole dried green cardamom pods (Elettaria cardamomum) from Idukki, Kerala, India, selected for colour and aroma and prepared for export.', category: 'Spices' },
    render: greenMain,
  });
  add({ path: 'cardamom-price-today-in-idukki/', title: 'Cardamom Price Today in Idukki, per Kg', description: 'Cardamom price today in Idukki: latest Spices Board auction average and highest rate per kg, recent sessions and our farm rates by size. Updated daily.', keywords: ['cardamom price today in idukki', 'idukki cardamom price', 'elachi price today', 'cardamom auction price idukki'], crumbs: [{ name: 'Cardamom price today in Idukki' }], faq: idukkiFaq, jsonld: () => idukkiDatasetLd(), render: idukkiPriceMain });
  add({ path: 'products/green-cardamom-price-list/', alternates: { en: 'products/green-cardamom-price-list/', ar: 'ar/green-cardamom-price/' }, alt: 'ar/green-cardamom-price/', title: 'Cardamom Price Today: Elaichi Rate per Kg', keywords: ['cardamom price today', 'elaichi price today', 'elachi price per kg', 'green cardamom price per kg'], description: 'Cardamom price today: green elaichi rate per kg by size and grade (8 mm, 7 mm, 6 mm). Retail and wholesale from Idukki, following the Spices Board auction.', crumbs: [{ name: 'Products', path: 'products/' }, { name: 'Price list' }], faq: priceFaq, jsonld: priceLd, render: priceListMain });
  add({ path: 'products/black-pepper/', title: 'Black Pepper: Whole Peppercorns from Kerala', description: 'Buy whole black pepper (kali mirch) from Kerala in 100 g, 250 g, 500 g and 1 kg pouches. Add to cart and order on WhatsApp.', keywords: ['black pepper', 'kali mirch', 'Kerala black pepper', 'buy black pepper online'], crumbs: [{ name: 'Products', path: 'products/' }, { name: 'Black pepper' }], faq: pepperFaq, jsonld: () => productLd(shop[2], 'products/black-pepper/', 'Senvora whole black pepper (kali mirch), Kerala', 'Whole black peppercorns, sourced from Kerala, in 100 g to 1 kg pouches.', 'assets/packs/pepper-100g-v2.webp'), render: pepperMain });
  add({ path: 'products/tea-powder/', title: 'Tea Powder: Wholesale and Retail', description: 'Tea powder from Senvora Spices for wholesale and retail buyers, supplied alongside green cardamom from Idukki, Kerala. Request a quote.', crumbs: [{ name: 'Products', path: 'products/' }, { name: 'Tea powder' }], faq: teaFaq, jsonld: () => productLd(shop[1], 'products/tea-powder/', 'Senvora tea powder for daily chai', 'Premium tea powder for strong everyday chai, in 250 g to 1 kg pouches. Wholesale on request.', 'assets/packs/tea-250g.webp'), render: teaMain });
  add({ path: 'products/cardamom-seeds/', title: 'Cardamom Seeds from Idukki, Kerala', description: 'Selected cardamom seeds from Idukki, Kerala for aroma-led food and beverage applications. Availability and specification confirmed on enquiry.', crumbs: [{ name: 'Products', path: 'products/' }, { name: 'Cardamom seeds' }], faq: seedsFaq, render: seedsMain });
  { const g = { ...guidePage, crumbs: [{ name: 'Green cardamom guide' }] }; add({ path: g.path, alternates: { en: g.path, ar: `ar/${g.path}` }, alt: `ar/${g.path}`, title: g.metaTitle, description: g.metaDescription, crumbs: g.crumbs, faq: g.faq, render: (ctx) => indiaMain(ctx, g) }); }
  for (const d of indiaPages) add({ path: d.path, title: d.metaTitle, description: d.metaDescription, keywords: d.keywords, geo: d.geo, locale: 'en_IN', crumbs: d.path === 'india/' ? [{ name: 'India' }] : [{ name: 'India', path: 'india/' }, { name: d.crumbName }], faq: d.faq, render: (ctx) => indiaMain(ctx, d) });
  for (const d of cityPages) add({ path: d.path, title: d.metaTitle, description: d.metaDescription, keywords: d.keywords, geo: d.geo, locale: 'en_IN', crumbs: d.path === 'india/' ? [{ name: 'India' }] : [{ name: 'India', path: 'india/' }, { name: d.crumbName }], faq: d.faq, render: (ctx) => indiaMain(ctx, d) });
  add({ path: 'markets/', title: 'Markets: Cardamom for the Gulf', description: 'Senvora Spices supplies whole green cardamom to importers in the UAE, Saudi Arabia, Qatar, Kuwait, Oman and Bahrain. Choose your market to learn more.', crumbs: [{ name: 'Markets' }], render: marketsIndexMain });
  for (const m of markets) {
    add({
      path: `markets/${m.slug}/`, title: m.metaTitle, description: m.metaDescription, keywords: m.keywords, geo: m.geo, locale: m.locale,
      crumbs: [{ name: 'Markets', path: 'markets/' }, { name: m.name }], faq: m.faq,
      ...(Object.hasOwn(marketsAr, m.slug) ? { alternates: { en: `markets/${m.slug}/`, ar: `ar/markets/${m.slug}/` }, alt: `ar/markets/${m.slug}/` } : {}),
      render: (ctx) => marketMain(ctx, m),
    });
  }
  add({ path: 'export/', title: 'Export Process: Order Cardamom from India', description: 'How Senvora Spices works with importers: requirements, samples, quotation, packing, documents and shipment, with FOB, CFR and CIF delivery terms explained.', crumbs: [{ name: 'Export process' }], render: exportMain });
  add({ path: 'shipping-and-returns/', title: 'Shipping, Payment and Returns | Senvora Spices', description: 'How ordering works at Senvora Spices: advance payment by UPI or bank transfer, tracked courier delivery within India, no cash on delivery and no returns on food.', crumbs: [{ name: 'Shipping and returns' }], faq: shippingFaq, render: shippingMain });
  add({ path: 'faq/', alternates: { en: 'faq/', ar: 'ar/faq/' }, alt: 'ar/faq/', title: 'FAQ: Buying Cardamom from India', description: 'Answers to common questions from importers about Senvora Spices’ green cardamom: samples, minimum orders, prices, delivery terms, documents and storage.', crumbs: [{ name: 'FAQ' }], faq: generalFaq, render: faqMain });
  add({ path: 'contact/', title: 'Contact', description: 'Contact Senvora Spices by email, phone or WhatsApp, or send your cardamom requirements through our enquiry form.', crumbs: [{ name: 'Contact' }], render: contactMain });
  add({ path: 'request-a-sample/', title: 'Request a Cardamom Sample', description: 'Request a sample of green cardamom from Idukki, Kerala. Tell Senvora Spices your requirements and destination and we will reply with next steps.', crumbs: [{ name: 'Request a sample' }], render: sampleMain });
  add({ path: 'journal/', title: 'Journal: Notes from the Spice Trail', description: 'Practical articles on Idukki cardamom, quality, sizes, Arabic coffee and importing spices from India, from Senvora Spices.', crumbs: [{ name: 'Journal' }], render: journalIndexMain });
  for (const a of articles) {
    add({
      path: `journal/${a.slug}/`, title: a.metaTitle || a.title, description: a.summary, ogType: 'article',
      crumbs: [{ name: 'Journal', path: 'journal/' }, { name: a.title }], article: a, ...(a.faq ? { faq: a.faq } : {}),
      render: (ctx) => articleMain(ctx, a),
    });
  }
  add({ path: '404.html', file: '404.html', title: 'Page not found', description: 'Page not found.', noindex: true, notFound: true, render: notFoundMain });
  return pages;
}

export { absUrl, plainText, breadcrumbLd, faqLd, organizationLd };
