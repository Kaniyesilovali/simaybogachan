/* Arama motoru ve yapay zekâ dosyaları.
   Çalıştırma: npm run seo  (site.json ya da bir sayfa değişince yeniden çalıştırın)

   Başlık, açıklama, hizmet, adım, soru-cevap ve tarih bilgisini sayfaların kendisinden okur.
   Her sayfanın <head> bölümündeki SEO işaretleri arasını yeniler; sitemap.xml, robots.txt ve llms.txt yazar.
   site.json: alanAdi "https://ornek.com", sehir "Alsancak", bolge "Girne", ulke "KKTC", sosyal ["https://instagram.com/..."] */
import { readFileSync, writeFileSync, readdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const kok = join(dirname(fileURLToPath(import.meta.url)), '..');
const oku = (y) => readFileSync(join(kok, y), 'utf8');
const yaz = (y, s) => writeFileSync(join(kok, y), s);
const ayar = JSON.parse(oku('site.json'));
const alan = (ayar.alanAdi || '').trim().replace(/\/+$/, '');
if (alan && !/^https?:\/\/[^/]+$/.test(alan)) throw new Error('site.json: alanAdi "https://ornek.com" biçiminde olmalı');

const AD = 'The Other Ritual';
const konum = [ayar.sehir, ayar.bolge, ayar.ulke].filter(Boolean).join(', ');
const varliklar = { '&amp;': '&', '&quot;': '"', '&#39;': "'", '&lt;': '<', '&gt;': '>', '&nbsp;': ' ' };
const metin = (h) => h.replace(/<[^>]+>/g, '').replace(/&[a-z#0-9]+;/g, (v) => varliklar[v] ?? v).replace(/\s+/g, ' ').trim();
const bul = (h, re) => { const m = h.match(re); return m ? metin(m[1]) : ''; };
const hepsi = (h, re) => [...h.matchAll(re)].map((m) => m.slice(1).map(metin));
const url = (y) => `${alan}/${y.replace(/(^|\/)index\.html$/, '$1')}`;

const klasor = (k) => readdirSync(join(kok, k)).filter((d) => d.endsWith('.html') && d !== 'index.html').sort().map((d) => `${k}/${d}`);
const projeler = klasor('projeler'), rehberler = klasor('rehber');
const sayfa = (yol) => {
  const html = oku(yol);
  return {
    yol, html, url: url(yol),
    title: bul(html, /<title>([\s\S]*?)<\/title>/),
    h1: bul(html, /<h1[^>]*>([\s\S]*?)<\/h1>/),
    aciklama: bul(html, /<meta name="description" content="([^"]*)"/),
    yayin: (html.match(/<time data-yayin datetime="([^"]+)"/) || [])[1],
    guncel: (html.match(/<time data-guncel datetime="([^"]+)"/) || [])[1],
  };
};
const ana = sayfa('index.html'), rehberAna = sayfa('rehber/index.html');
const projeS = projeler.map(sayfa), rehberS = rehberler.map(sayfa);

const hizmetler = hepsi((ana.html.match(/<section id="hizmetler"[\s\S]*?<\/section>/) || [''])[0], /<li class="hizmet[\s\S]*?<h3[^>]*>([\s\S]*?)<\/h3>\s*<p[^>]*>([\s\S]*?)<\/p>/g);
const adimlar = hepsi(ana.html, /<li class="adim[\s\S]*?<\/span>([\s\S]*?)<\/h3>\s*<p[^>]*>([\s\S]*?)<\/p>/g);
const eposta = (ana.html.match(/id="eposta"[^>]*href="mailto:([^"]+)"/) || [])[1] || '';
const gercekEposta = eposta && !/@example\./.test(eposta) ? eposta : '';

const ISLETME = { '@id': `${alan}/#isletme` }, SITE = { '@id': `${alan}/#site` };
const site = { '@type': 'WebSite', ...SITE, name: AD, url: ana.url, inLanguage: 'tr', publisher: ISLETME };
const isletme = {
  '@type': 'ProfessionalService', ...ISLETME, name: AD, description: ana.aciklama, url: ana.url,
  logo: `${alan}/img/logo.svg`, image: `${alan}/img/paylasim.jpg`,
  ...(gercekEposta && { email: gercekEposta }),
  ...(ayar.sehir && { address: { '@type': 'PostalAddress', addressLocality: ayar.sehir, ...(ayar.bolge && { addressRegion: ayar.bolge }), ...(ayar.ulke && { addressCountry: ayar.ulke }) } }),
  ...(ayar.sosyal.length && { sameAs: ayar.sosyal }),
  hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Hizmetler', itemListElement: hizmetler.map(([name, description]) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name, description, provider: ISLETME } })) },
};
// Ana sayfa dışındaki sayfalarda yayıncı olarak kısa kimlik yeter
const kimlik = { '@type': 'ProfessionalService', ...ISLETME, name: AD, url: ana.url, logo: isletme.logo, image: isletme.image, ...(ayar.sosyal.length && { sameAs: ayar.sosyal }) };
const kirinti = (...adim) => ({ '@type': 'BreadcrumbList', itemListElement: adim.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) });

function sema(s) {
  if (s === ana) return [site, isletme, { '@type': 'WebPage', '@id': `${s.url}#sayfa`, url: s.url, name: s.title, description: s.aciklama, inLanguage: 'tr', isPartOf: SITE, about: ISLETME }];
  if (s === rehberAna) return [kimlik, site, { '@type': 'CollectionPage', url: s.url, name: s.h1, description: s.aciklama, inLanguage: 'tr', isPartOf: SITE,
    mainEntity: { '@type': 'ItemList', itemListElement: rehberS.map((r, i) => ({ '@type': 'ListItem', position: i + 1, name: r.h1, url: r.url })) } }, kirinti(['Ana sayfa', ana.url], ['Rehber', s.url])];
  if (rehberS.includes(s)) {
    const sorular = hepsi((s.html.match(/<dl class="sss">[\s\S]*?<\/dl>/) || [''])[0], /<dt>([\s\S]*?)<\/dt>\s*<dd>([\s\S]*?)<\/dd>/g);
    const kaynaklar = [...(s.html.match(/<ul class="kaynaklar">[\s\S]*?<\/ul>/) || [''])[0].matchAll(/href="([^"]+)"/g)].map((m) => m[1].replace(/&amp;/g, '&'));
    return [kimlik, site,
      { '@type': 'BlogPosting', '@id': `${s.url}#yazi`, headline: s.h1, description: s.aciklama, url: s.url, mainEntityOfPage: s.url, inLanguage: 'tr', image: `${alan}/img/paylasim.jpg`,
        datePublished: s.yayin, dateModified: s.guncel || s.yayin, author: ISLETME, publisher: ISLETME, isPartOf: SITE, ...(kaynaklar.length && { citation: kaynaklar }) },
      ...(sorular.length ? [{ '@type': 'FAQPage', '@id': `${s.url}#sorular`, mainEntity: sorular.map(([name, text]) => ({ '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text } })) }] : []),
      kirinti(['Ana sayfa', ana.url], ['Rehber', rehberAna.url], [s.h1, s.url])];
  }
  // Proje sayfaları: fotoğraflar temsili olduğu sürece tasarım The Other Ritual'a atfedilmez, fotoğrafçı belirtilir.
  const foto = s.html.match(/Fotoğraflar: <a[^>]*href="([^"]+)">([^<]+)</);
  const klas = s.yol.replace('projeler/', '').replace('.html', '');
  return [kimlik, site, { '@type': 'WebPage', url: s.url, name: s.h1, description: s.aciklama, inLanguage: 'tr', isPartOf: SITE,
    primaryImageOfPage: { '@type': 'ImageObject', contentUrl: `${alan}/img/${klas}/ana.jpg`, ...(foto && { creditText: `${foto[2]} / Unsplash`, creator: { '@type': 'Person', name: foto[2], url: foto[1] } }) } },
    kirinti(['Ana sayfa', ana.url], [s.h1, s.url])];
}

for (const s of [ana, rehberAna, ...projeS, ...rehberS]) {
  const proje = projeS.includes(s);
  const gorsel = proje ? `img/${s.yol.replace('projeler/', '').replace('.html', '')}/ana.jpg` : 'img/paylasim.jpg';
  const satirlar = [
    '<!-- SEO:BASLA  Bu bölümü "npm run seo" yazar, elle değiştirmeyin -->',
    '<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1">',
    `<meta property="og:type" content="${rehberS.includes(s) ? 'article' : 'website'}">`,
    '<meta property="og:locale" content="tr_TR">',
    `<meta property="og:site_name" content="${AD}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    ...(alan ? [`<link rel="canonical" href="${s.url}">`, `<meta property="og:url" content="${s.url}">`, `<meta property="og:image" content="${alan}/${gorsel}">`] : []),
    `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': sema(s) }).replace(/</g, '\\u003c')}</script>`,
    '<!-- SEO:BITTI -->',
  ].join('\n');
  const temiz = s.html.replace(/<!-- SEO:BASLA[\s\S]*?SEO:BITTI -->\n?/, '');
  const yeni = temiz.replace('</head>', () => `${satirlar}\n</head>`);
  if (yeni !== s.html) yaz(s.yol, yeni);
}

yaz('robots.txt', `# Arama motorları ve yapay zekâ asistanları (GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, Google-Extended...) siteyi okuyabilir.
User-agent: *
Allow: /
${alan ? `\nSitemap: ${alan}/sitemap.xml\n` : ''}`);

if (alan) {
  yaz('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[ana, rehberAna, ...rehberS, ...projeS].map((s) => `  <url><loc>${s.url}</loc>${s.guncel ? `<lastmod>${s.guncel}</lastmod>` : ''}</url>`).join('\n')}
</urlset>
`);
} else rmSync(join(kok, 'sitemap.xml'), { force: true });

yaz('llms.txt', `# ${AD}

> İç mimarlık${konum ? `, ${konum}` : ''}. ${ana.aciklama.replace(`${AD}. `, '')}

${gercekEposta ? `İletişim: ${gercekEposta}\n\n` : ''}## Hizmetler

${hizmetler.map(([a, b]) => `- ${a}: ${b}`).join('\n')}

## Çalışma süreci

${adimlar.map(([a, b], i) => `${i + 1}. ${a}: ${b}`).join('\n')}

## Rehber

${rehberS.map((r) => `- [${r.h1}](${r.url}): ${r.aciklama}`).join('\n')}

## Projeler

Görsel temsili olan projeler sayfalarında "Temsili" olarak işaretlidir; uygulanmış iş olarak aktarılmamalıdır.

${projeS.map((p) => `- [${p.h1}](${p.url}): ${/font-semibold">Temsili</.test(p.html) ? 'Temsili. ' : ''}${p.aciklama}`).join('\n')}
`);

console.log(`${2 + projeS.length + rehberS.length} sayfa, robots.txt ve llms.txt güncellendi.`);
if (alan) console.log('sitemap.xml yazıldı.');
else console.warn('UYARI: site.json içinde alanAdi boş. Canonical, paylaşım görseli ve sitemap.xml yazılmadı.');
if (!ayar.sehir) console.warn('UYARI: site.json içinde sehir boş. Yerel aramalar için doldurun.');
if (!gercekEposta) console.warn('UYARI: index.html içindeki e-posta adresi hâlâ örnek (example.com).');
