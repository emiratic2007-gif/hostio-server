// Builds the static SEO pages of proovsite.com into public/proov/site/.
// Run after changing the landing copy (i18n.js), the legal texts (legal.js) or content.mjs:
//   cd tools/seo && npm install && node build.mjs
// The worker (cloudflare/proov.js) serves /de/, /en/, ... from public/proov/site/ and /sitemap.xml from there.
import fs from 'node:fs';
import path from 'node:path';
import { appWindow, render } from './render.mjs';
import { SITE, LANGS, LOCALE, HOME, LEGAL, UI, PAGES } from './content.mjs';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const OUT = path.join(ROOT, 'public/proov/site');
const V = (fs.readFileSync(path.join(ROOT, 'public/proov/index.html'), 'utf8').match(/app\.js\?v=(\d+)/) || [])[1];
if (!V) throw new Error('no ?v= in index.html');
const TODAY = new Date().toISOString().slice(0, 10);
const LEGAL_LANGS = ['de', 'en', 'bs'];   // legal.js has these; fr and it show the English texts

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const u = (lang, slug = '') => `${SITE}/${lang}/${slug ? slug + '/' : ''}`;
const legalLang = l => (LEGAL_LANGS.includes(l) ? l : 'en');
const legalUrl = (kind, l) => u(legalLang(l), LEGAL[kind][legalLang(l)]);
const ld = o => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;

const W = {};
const win = l => W[l] || (W[l] = appWindow(l));

/* ---------- shared pieces ---------- */
function head({ lang, title, desc, url, alts, xdef, type = 'website', jsonld = [], extraCss = true }) {
  const altTags = Object.entries(alts).map(([l, h]) => `<link rel="alternate" hreflang="${l}" href="${h}">`).join('\n')
    + (xdef ? `\n<link rel="alternate" hreflang="x-default" href="${xdef}">` : '');
  const ogAlt = Object.keys(alts).filter(l => l !== lang).map(l => `<meta property="og:locale:alternate" content="${LOCALE[l]}">`).join('\n');
  return `<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1">
<link rel="canonical" href="${url}">
${altTags}
<meta property="og:type" content="${type}">
<meta property="og:site_name" content="Proov">
<meta property="og:locale" content="${LOCALE[lang]}">
${ogAlt}
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${SITE}/proov/og.png">
<meta property="og:image:width" content="1640">
<meta property="og:image:height" content="624">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#0E2419">
<link rel="icon" href="/proov/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/proov/icon-180.png">
<link rel="preload" href="/assets/fonts/poppins-600-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/instrument-sans-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/fonts/fonts.css">
<link rel="stylesheet" href="/proov/app.css?v=${V}">
${extraCss ? `<link rel="stylesheet" href="/proov/site.css?v=${V}">` : ''}
${jsonld.map(ld).join('\n')}`;
}

const ORG = { '@type': 'Organization', '@id': `${SITE}/#org`, name: 'Hostio', url: 'https://hostio.ba/', email: 'info@hostio.ba', logo: `${SITE}/proov/icon-512.png` };
const APP = (lang, desc) => ({
  '@type': 'SoftwareApplication', '@id': `${SITE}/#app`, name: 'Proov', url: `${SITE}/`, applicationCategory: 'BusinessApplication',
  applicationSubCategory: 'Field service management', operatingSystem: 'Web, Android, iOS', description: desc,
  inLanguage: ['de', 'en', 'fr', 'it', 'bs'], image: `${SITE}/proov/og.png`, publisher: { '@id': `${SITE}/#org` },
  offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR', description: lang === 'de' ? 'Kostenlos während der Einführungsphase' : 'Free during the launch phase' },
});
const faqLd = (qa, lang) => ({ '@type': 'FAQPage', inLanguage: lang, mainEntity: qa.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });

// The app's header/footer pieces in each language.
const bits = l => {
  const w = win(l);
  return { logo: render(w, 'LOGO()'), mark: render(w, 'MARK(18)'), markBig: render(w, 'MARK(40, true)'), byh: render(w, 'BYH()'), check: render(w, "ic('check', 16, 2.6)"), tick: render(w, "ic('check', 14, 3)"), lock: render(w, "ic('lock', 18, 2)"), phone: render(w, "ic('phone', 18)"), nosig: render(w, "ic('nosig', 18)"), file: render(w, "ic('file', 18)"), down: render(w, "ic('down', 18, 2)"), langSel: render(w, 'langSel()'), legal: render(w, 'LG().footer'), land: render(w, "dict('land')"), faq: render(w, "dict('faq')") };
};

// App links -> static URLs: sign-up and login go to the app at the root, legal pages to their own URLs.
function fixLinks(html, l) {
  return html
    .replace(/href="#\/"/g, `href="/${l}/"`)
    .replace(/href="#\/start"/g, 'href="/#/start"')
    .replace(/href="#\/prijava"/g, 'href="/#/prijava"')
    .replace(/href="#\/privatnost"/g, `href="${legalUrl('privacy', l).replace(SITE, '')}"`)
    .replace(/href="#\/uslovi"/g, `href="${legalUrl('terms', l).replace(SITE, '')}"`)
    .replace(/href="#\/impressum"/g, `href="${legalUrl('imprint', l).replace(SITE, '')}"`);
}

const kwPages = l => Object.entries(PAGES).filter(([, p]) => p[l]).map(([k, p]) => [k, p[l]]);
const footNav = l => {
  const pages = kwPages(l);
  return pages.length ? `<nav class="footnav" aria-label="${esc(UI[l].solutions)}">${pages.map(([, p]) => `<a href="/${l}/${p.slug}/">${esc(p.nav)}</a>`).join('')}</nav>` : '';
};
const legalNav = l => { const f = bits(l).legal; return `<nav class="legl" aria-label="${esc(f.privacy)}"><a href="${legalUrl('privacy', l).replace(SITE, '')}">${esc(f.privacy)}</a><a href="${legalUrl('terms', l).replace(SITE, '')}">${esc(f.terms)}</a><a href="${legalUrl('imprint', l).replace(SITE, '')}">${esc(f.imprint)}</a></nav>`; };
const LANG_NAMES = { de: 'Deutsch', en: 'English', bs: 'Bosanski', fr: 'Français', it: 'Italiano' };
const langNav = () => `<nav class="footnav" aria-label="Language">${LANGS.map(k => `<a href="/${k}/" hreflang="${k}">${LANG_NAMES[k]}</a>`).join('')}</nav>`;
const footer = l => `<footer class="pub-foot wide"><span class="row" style="gap:8px">${bits(l).mark}<span>Proov</span></span>${footNav(l)}${legalNav(l)}${langNav()}${bits(l).byh}</footer>`;
const solCards = (l, keys) => `<div class="solg">${keys.map(k => { const p = PAGES[k][l]; return `<a class="solc" href="/${l}/${p.slug}/"><b>${esc(p.nav)}</b><span>${esc(p.desc.split('. ')[0].replace(/\.$/, ''))}.</span><em>${esc(UI[l].more)} →</em></a>`; }).join('')}</div>`;

function write(rel, html) {
  const f = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, html);
}
const sitemap = [];   // { loc, alts, prio }

/* ---------- home pages: the app's own landing, pre-rendered ---------- */
const homeAlts = Object.fromEntries(LANGS.map(l => [l, u(l)]));
for (const l of LANGS) {
  const M = HOME[l], B = bits(l);
  let body = fixLinks(render(win(l), 'landing()'), l);
  body = body.replace('<h1>', `<p class="kick">${esc(M.kicker)}</p><h1>`);
  if (M.sol_h) body = body.replace('<section class="sec2 faq"', `<section class="sec2" id="loesungen"><div class="s2h rv"><h2>${esc(M.sol_h)}</h2><p>${esc(M.sol_p)}</p></div>${solCards(l, Object.keys(PAGES))}</section>\n  <section class="sec2 faq"`);
  body = body.replace(/<footer class="pub-foot">[\s\S]*<\/footer>/, footer(l));
  const url = u(l);
  const jsonld = [{ '@context': 'https://schema.org', '@graph': [ORG, APP(l, M.desc),
    { '@type': 'WebSite', '@id': `${SITE}/#web`, url: `${SITE}/`, name: 'Proov', publisher: { '@id': `${SITE}/#org` }, inLanguage: LANGS },
    { '@type': 'WebPage', '@id': url, url, name: M.title, description: M.desc, inLanguage: l, isPartOf: { '@id': `${SITE}/#web` }, about: { '@id': `${SITE}/#app` } },
    faqLd(B.faq, l)] }];
  const html = `<!doctype html>
<html lang="${l}" data-lp>
<head>
${head({ lang: l, title: M.title, desc: M.desc, url, alts: homeAlts, xdef: `${SITE}/`, jsonld })}
<noscript><style>.rv{opacity:1;transform:none}</style></noscript>
</head>
<body>
<div id="app">${body}</div>
<script src="/proov/vendor/supabase-2.120.0.js" defer></script>
<script src="/proov/i18n.js?v=${V}" defer></script>
<script src="/proov/legal.js?v=${V}" defer></script>
<script src="/proov/app.js?v=${V}" defer></script>
</body>
</html>
`;
  write(`${l}/index.html`, html);
  sitemap.push({ loc: url, alts: homeAlts, xdef: `${SITE}/`, prio: '1.0' });
}
sitemap.unshift({ loc: `${SITE}/`, alts: homeAlts, xdef: `${SITE}/`, prio: '1.0' });

/* ---------- keyword pages ---------- */
function header(l) {
  return `<header class="pub-top"><a class="logo" href="/${l}/" aria-label="Proov">${bits(l).logo}</a><div class="acts">${bits(l).langSel}<a class="btn btn-o" href="/#/prijava">${esc(UI[l].login)}</a></div></header>`;
}
for (const [key, P] of Object.entries(PAGES)) {
  const alts = Object.fromEntries(Object.entries(P).map(([l, p]) => [l, u(l, p.slug)]));
  for (const [l, p] of Object.entries(P)) {
    const B = bits(l), T = UI[l], url = u(l, p.slug);
    const demo = p.demo;
    const sections = p.sections.map(s => `<section class="sec2"><div class="s2h"><h2>${esc(s.h)}</h2></div><div class="prose">${(s.p || []).map(x => `<p>${esc(x)}</p>`).join('')}${s.list ? `<ul>${s.list.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}</div>${s.steps ? `<ol class="stl">${s.steps.map(([h, t]) => `<li><h3>${esc(h)}</h3><p>${esc(t)}</p></li>`).join('')}</ol>` : ''}</section>`).join('\n');
    const body = `<div class="pub kw">
${header(l)}
<nav class="crumbs" aria-label="Breadcrumb"><ol><li><a href="/${l}/">${esc(T.home)}</a></li><li aria-current="page">${esc(p.nav)}</li></ol></nav>
<main>
<section class="hero">
  <div class="hc">
    <p class="kick">${esc(p.kicker)}</p>
    <h1>${esc(p.h1)}</h1>
    <p class="lead">${esc(p.lead)}</p>
    <div class="acts"><a class="btn btn-p btn-lg" href="/#/start">${esc(T.register)}</a></div>
    <p class="freel">${B.check} ${esc(T.free)}</p>
    <ul class="facts">${[[B.phone, B.land.fact1], [B.nosig, B.land.fact2], [B.file, B.land.fact3]].map(([i, x]) => `<li>${i}<span>${esc(x)}</span></li>`).join('')}</ul>
  </div>
  <div class="demo" aria-hidden="true">
    <div class="sb"><div><div class="dt">${esc(demo.title)}</div><div class="dsub">${esc(demo.team)}</div></div><div class="dt dc">${demo.done}/${demo.total}</div></div>
    <div class="seg">${Array.from({ length: demo.total }, (_, i) => `<i class="${i < demo.done ? 'on' : ''}"></i>`).join('')}</div>
    <div class="dl">${demo.tasks.map(x => `<div class="di"><span class="ck">${B.tick}</span>${esc(x)}</div>`).join('')}</div>
    <div class="lockb">${B.lock} ${esc(demo.lock)}</div>
  </div>
</section>
${sections}
<section class="sec2 faq"><div class="s2h"><h2>${esc(T.faq)}</h2></div>
  <div class="faql">${p.faq.map(([q, a]) => `<details><summary>${esc(q)}${B.down}</summary><p>${esc(a)}</p></details>`).join('')}</div></section>
<section class="sec2"><div class="s2h"><h2>${esc(T.related)}</h2></div>${solCards(l, p.related)}</section>
<section class="cta2"><div>${B.markBig}<h2>${esc(T.end_h)}</h2><p>${esc(T.end_p)}</p></div><a class="btn btn-g btn-lg" href="/#/start">${esc(T.register)}</a></section>
</main>
${footer(l)}
</div>`;
    const jsonld = [{ '@context': 'https://schema.org', '@graph': [ORG, APP(l, HOME[l].desc),
      { '@type': 'WebPage', '@id': url, url, name: p.title, description: p.desc, inLanguage: l, about: { '@id': `${SITE}/#app` }, isPartOf: { '@type': 'WebSite', '@id': `${SITE}/#web`, url: `${SITE}/`, name: 'Proov' }, breadcrumb: { '@id': url + '#crumbs' } },
      { '@type': 'BreadcrumbList', '@id': url + '#crumbs', itemListElement: [{ '@type': 'ListItem', position: 1, name: T.home, item: u(l) }, { '@type': 'ListItem', position: 2, name: p.nav, item: url }] },
      faqLd(p.faq, l)] }];
    write(`${l}/${p.slug}/index.html`, `<!doctype html>
<html lang="${l}">
<head>
${head({ lang: l, title: p.title, desc: p.desc, url, alts, xdef: alts.en, jsonld })}
</head>
<body>
<div id="app">${body}</div>
<script src="/proov/site.js?v=${V}" defer></script>
</body>
</html>
`);
    sitemap.push({ loc: url, alts, xdef: alts.en, prio: '0.9' });
  }
}

/* ---------- legal pages ---------- */
for (const [kind, slugs] of Object.entries(LEGAL)) {
  const alts = Object.fromEntries(LEGAL_LANGS.map(l => [l, u(l, slugs[l])]));
  for (const l of LEGAL_LANGS) {
    const w = win(l), doc = render(w, `LG().${kind}`), url = u(l, slugs[l]);
    let body = fixLinks(render(w, `legalPage('${kind}')`), l);
    body = body.replace(/<footer class="pub-foot">[\s\S]*<\/footer>/, footer(l));
    write(`${l}/${slugs[l]}/index.html`, `<!doctype html>
<html lang="${l}">
<head>
${head({ lang: l, title: `${doc.title} | Proov`, desc: `${doc.title}: Proov, product by Hostio.`, url, alts, xdef: alts.en, jsonld: [] })}
</head>
<body>
<div id="app">${body}</div>
<script src="/proov/site.js?v=${V}" defer></script>
</body>
</html>
`);
    sitemap.push({ loc: url, alts, xdef: alts.en, prio: '0.3' });
  }
}

/* ---------- 404 ---------- */
{
  const l = 'en', T = UI.en;
  write('404.html', `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(T.notfound_h)} | Proov</title><meta name="robots" content="noindex">
<link rel="icon" href="/proov/icon.svg" type="image/svg+xml">
<link rel="stylesheet" href="/assets/fonts/fonts.css"><link rel="stylesheet" href="/proov/app.css?v=${V}"><link rel="stylesheet" href="/proov/site.css?v=${V}">
</head>
<body><div id="app"><div class="pub">
<header class="pub-top"><a class="logo" href="/" aria-label="Proov">${bits(l).logo}</a></header>
<main class="nf"><h1>${esc(T.notfound_h)}</h1><p>${esc(T.notfound_p)} <a href="/de/">Deutsch</a> · <a href="/en/">English</a></p>${solCards('en', Object.keys(PAGES))}</main>
${footer(l)}</div></div></body></html>
`);
}

/* ---------- sitemap ---------- */
const smUrl = s => `<url><loc>${s.loc}</loc><lastmod>${TODAY}</lastmod><priority>${s.prio}</priority>
${Object.entries(s.alts).map(([l, h]) => `<xhtml:link rel="alternate" hreflang="${l}" href="${h}"/>`).join('\n')}
${s.xdef ? `<xhtml:link rel="alternate" hreflang="x-default" href="${s.xdef}"/>` : ''}</url>`;
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${sitemap.map(smUrl).join('\n')}
</urlset>
`);

for (const w of Object.values(W)) w.close();
console.log(`built ${sitemap.length} pages (v${V}) into public/proov/site/`);
