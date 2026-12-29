import { access, readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { JSDOM } from 'jsdom';
import { validatePageModified } from './page-modified.mjs';
import { parseInspectionUrls } from './search-console-targets.mjs';

const SITE_URL = 'https://calinmeters.com';
const OUT_DIR = path.resolve('out');
const localizedRoutePairs = JSON.parse(
  await readFile(path.resolve('data/i18n-routes.json'), 'utf8'),
);
const localizedRouteLookup = new Map(
  localizedRoutePairs.flatMap((pair) => [
    [pair.en, pair],
    [pair.fr, pair],
  ]),
);
const expectedProductSlugs = [
  'sts-prepaid-electricity-meter',
  'sts-prepaid-water-meter',
  'sts-prepaid-gas-meter',
  'ca168-lorawan-sts-prepaid-electricity-meter',
  'ca168-gprs-sts-prepaid-electricity-meter',
  'ca168-sts-prepaid-electricity-meter',
  'ca368-gprs-sts-prepaid-three-phase-electricity-meter',
  'ca368-sts-prepaid-three-phase-electricity-meter',
  'ct-operated-electricity-meter',
  'sts-prepaid-multi-jet-water-meter-plastic',
  'sts-prepaid-multi-jet-water-meter-brass',
  'sts-prepaid-ultrasonic-water-meter',
  'ca768-lorawan-sts-prepaid-gas-meter',
];
const expectedFrenchSlugs = [
  'compteur-electricite-prepaye-sts',
  'compteur-eau-prepaye-sts',
  'ca168-compteur-electricite-prepaye-sts-lorawan',
  'ca168-compteur-electricite-prepaye-sts-gprs',
  'ca168-compteur-electricite-prepaye-sts',
  'ca368-compteur-electricite-prepaye-triphase-gprs',
  'ca368-compteur-electricite-prepaye-triphase-sts',
  'ca568-compteur-eau-prepaye-multijet-plastique',
  'ca568-compteur-eau-prepaye-multijet-laiton',
  'ca568-compteur-eau-prepaye-ultrasonique',
];
const categorySlugs = new Set([
  'sts-prepaid-electricity-meter', 'sts-prepaid-water-meter', 'sts-prepaid-gas-meter',
  'compteur-electricite-prepaye-sts', 'compteur-eau-prepaye-sts',
]);
const videos = JSON.parse(await readFile(path.resolve('data/calin-videos.json'), 'utf8'));
const watchPages = new Map(Object.entries(videos).map(([key, film]) => [film.path, {
  ...film,
  thumbnail: `${SITE_URL}/media/calin/${key}.jpg`,
  player: `https://www.youtube-nocookie.com/embed/${film.youtube}`,
}]));
if (watchPages.size !== 7 || Object.keys(videos).length !== 7
  || new Set(Object.values(videos).map(film => film.youtube)).size !== 7) {
  throw new Error('Expected seven distinct videos and seven distinct watch pages.');
}
const expectedGuideRoutes = [
  '/guides/ca168-cs23-gprs-meter-and-ciu/',
  '/guides/water-meter-and-ciu-troubleshooting/',
  ...watchPages.keys(),
];
const expectedSolutions = [
  'solar-mini-grid-metering', 'oem-skd-ckd-meter-manufacturing',
  'lorawan-prepaid-water-metering', 'sts-vending-system-api',
];
const expectedPageCount = 2 + expectedProductSlugs.length + expectedFrenchSlugs.length
  + expectedSolutions.length + expectedGuideRoutes.length;
const quoteOnlyModelRoutes = new Set([
  ...expectedProductSlugs.filter((slug) => !categorySlugs.has(slug)).map((slug) => `/products/${slug}/`),
  ...expectedFrenchSlugs.filter((slug) => !categorySlugs.has(slug)).map((slug) => `/fr/produits/${slug}/`),
]);
const forbiddenClaims = [
  /STS certified/i,
  /multiple product certifications/i,
  /15\+\s*years/i,
  /50\+\s*countries/i,
  /18 months from the date/i,
  /over 1,000 units deployed/i,
  /up to 2 kilometers/i,
  /500 meters per LoRaWAN gateway/i,
  /client au Cameroun/i,
  /déploiement (?:au|en) (?:Cameroun|Sénégal|Côte d['’]Ivoire|Togo|Haïti)/i,
  /bureau local (?:au|en) (?:Afrique|Cameroun|Sénégal|Côte d['’]Ivoire|Togo|Haïti)/i,
];

const failures = [];

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = await Promise.all(entries.map(async (entry) => {
    const entryPath = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(entryPath) : [entryPath];
  }));

  return files.flat();
}

function routeFromHtml(filePath) {
  const relative = path.relative(OUT_DIR, filePath).split(path.sep).join('/');
  if (relative === 'index.html') return '/';
  if (!relative.endsWith('/index.html')) return null;

  const route = `/${relative.slice(0, -'index.html'.length)}`;
  return route === '/404/' ? null : route;
}

function extractAttribute(tag, name) {
  const match = tag.match(new RegExp(`${name}=["']([^"']+)["']`, 'i'));
  return match?.[1];
}

function report(route, message) {
  failures.push(`${route}: ${message}`);
}

function structuredNodes(value) {
  if (Array.isArray(value)) return value.flatMap(structuredNodes);
  if (!value || typeof value !== 'object') return [];
  return [value, ...Object.values(value).flatMap(structuredNodes)];
}

function verifyCategoryAnswers(route, html, nodes) {
  const slug = route.split('/').at(-2);
  if (!categorySlugs.has(slug)) return;
  const dom = new JSDOM(html);
  const doc = dom.window.document;
  const clean = (s) => (s ?? '').replace(/\s+/g, ' ').trim();
  const faqs = nodes.filter((node) => node['@type'] === 'FAQPage');
  const questions = faqs[0]?.mainEntity;
  const panels = [...doc.querySelectorAll('main details')];
  if (faqs.length !== 1 || !Array.isArray(questions) || !panels.length || panels.length !== questions.length) {
    report(route, 'category FAQ must describe the complete set of visible answers');
  } else {
    const seen = new Set();
    for (const [index, panel] of panels.entries()) {
      const question = clean(panel.querySelector('summary')?.textContent);
      const answer = clean(panel.querySelector('p')?.textContent);
      const item = questions[index];
      if (!question || !answer || seen.has(question) || item?.['@type'] !== 'Question'
        || item?.acceptedAnswer?.['@type'] !== 'Answer' || clean(item.name) !== question
        || clean(item.acceptedAnswer.text) !== answer) {
        report(route, `duplicate or mismatched category answer at position ${index + 1}`);
      }
      seen.add(question);
    }
  }
  dom.window.close();
}

function routeTarget(value) {
  const clean = value.split('#')[0].split('?')[0];
  if (!clean || clean === '/') return path.join(OUT_DIR, 'index.html');
  if (path.extname(clean)) return path.join(OUT_DIR, clean.slice(1));
  return path.join(OUT_DIR, clean.slice(1), 'index.html');
}

async function exists(filePath) {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function verifyWatchPage(route, html, nodes) {
  const film = watchPages.get(route);
  const objects = nodes.filter(node => [node['@type']].flat().includes('VideoObject'));
  if (!film) {
    if (objects.length) report(route, 'VideoObject belongs on the primary watch page only');
    return;
  }
  const canonical = new URL(route, SITE_URL).href;
  const video = objects[0];
  const webpage = nodes.find(node => node['@type'] === 'WebPage');
  if (!Number.isInteger(film.duration) || film.duration <= 0 || !Number.isFinite(Date.parse(film.uploadDate))
    || !/^[\w-]{11}$/.test(film.youtube) || !film.title || !film.description || !film.transcript) {
    report(route, 'invalid watch page registry entry');
  }
  if (objects.length !== 1 || video?.['@id'] !== canonical + '#video'
    || video.mainEntityOfPage?.['@id'] !== canonical + '#webpage'
    || webpage?.mainEntity?.['@id'] !== canonical + '#video'
    || webpage?.['@id'] !== canonical + '#webpage' || webpage.url !== canonical) {
    report(route, 'expected one VideoObject linked to its canonical WebPage');
  }
  if (video?.name !== film.title || video?.description !== film.description
    || video?.duration !== 'PT' + film.duration + 'S' || video?.uploadDate !== film.uploadDate
    || video?.embedUrl !== film.player || ![video?.thumbnailUrl].flat().includes(film.thumbnail)
    || video?.transcript !== film.transcript) {
    report(route, 'VideoObject fields do not match the registered video');
  }
  // Parse the initial HTML without running scripts or fetching the player.
  const dom = new JSDOM(html);
  const doc = dom.window.document;
  const frames = doc.querySelectorAll('main #video iframe');
  if (doc.querySelectorAll('main iframe, main video').length !== 1
    || !doc.querySelector('main #watch > h1 + figure#video > iframe')
    || !doc.querySelector('main #video details > summary')
    || !doc.querySelector('main #video details')?.textContent.includes(film.transcript)) {
    report(route, 'watch pages need one primary player immediately after the heading and a matching transcript');
  }
  if (frames.length !== 1 || frames[0].getAttribute('src') !== film.player
    || frames[0].getAttribute('loading') === 'lazy' || frames[0].getAttribute('title') !== film.title) {
    report(route, 'missing or incorrect initial watch page iframe');
  }
  if (doc.querySelector('meta[property="og:image"]')?.content !== film.thumbnail
    || doc.querySelector('meta[name="twitter:image"]')?.content !== film.thumbnail) {
    report(route, 'watch page social previews must use its own thumbnail');
  }
  dom.window.close();
  const thumbnailPath = new URL(film.thumbnail).pathname;
  const original = path.join('public', thumbnailPath);
  const exported = routeTarget(thumbnailPath);
  if (!await exists(original) || !await exists(exported)
    || !(await readFile(original)).equals(await readFile(exported))) {
    report(route, 'missing or stale video thumbnail ' + thumbnailPath);
  }
}

function verifyVideoSitemap(xml) {
  const ns = 'http://www.google.com/schemas/sitemap-video/1.1';
  const dom = new JSDOM(xml, { contentType: 'application/xml' });
  const doc = dom.window.document;
  if (doc.documentElement.lookupNamespaceURI('video') !== ns
    || doc.getElementsByTagNameNS(ns, 'video').length !== watchPages.size) {
    failures.push('sitemap must declare the video namespace and list one video per watch page');
  }
  for (const entry of doc.getElementsByTagName('url')) {
    const loc = entry.getElementsByTagName('loc')[0]?.textContent;
    if (!loc) continue;
    const route = new URL(loc).pathname;
    const film = watchPages.get(route);
    const entries = entry.getElementsByTagNameNS(ns, 'video');
    if (entries.length !== (film ? 1 : 0)) report(route, 'incorrect video count in sitemap');
    if (!film || !entries.length) continue;
    const expected = {
      thumbnail_loc: film.thumbnail, title: film.title, description: film.description,
      player_loc: film.player, duration: String(film.duration), publication_date: film.uploadDate,
    };
    for (const [name, value] of Object.entries(expected)) {
      const tags = entries[0].getElementsByTagNameNS(ns, name);
      if (tags.length !== 1 || tags[0].textContent !== value) report(route, 'incorrect sitemap video:' + name);
    }
  }
  dom.window.close();
}

const allFiles = await walk(OUT_DIR);
const pages = allFiles
  .filter((file) => file.endsWith('.html'))
  .map((file) => ({ file, route: routeFromHtml(file) }))
  .filter((page) => page.route)
  .sort((a, b) => a.route.localeCompare(b.route));

if (pages.length !== expectedPageCount) {
  failures.push(`expected exactly ${expectedPageCount} public HTML pages, received ${pages.length}`);
}
for (const route of expectedGuideRoutes) {
  if (!pages.some(page => page.route === route)) failures.push(`missing practical guide: ${route}`);
}

for (const pair of localizedRoutePairs) {
  for (const route of [pair.en, pair.fr]) {
    if (!pages.some((page) => page.route === route)) {
      failures.push(`missing localized route from registry: ${route}`);
    }
  }
}

const titles = new Map();
const canonicals = new Map();

for (const page of pages) {
  const html = await readFile(page.file, 'utf8');
  const route = page.route;
  const expectedLanguage = route.startsWith('/fr/') ? 'fr' : 'en';
  let hasSupportLink = false;
  let inquiryLinks = 0;
  for (const [anchor, href] of html.matchAll(/<a\b[^>]*\shref="(\/[^"]*)"[^>]*>/gi)) {
    const target = new URL(href.replaceAll('&amp;', '&'), SITE_URL);
    if (target.searchParams.has('productName') || target.searchParams.has('buyer')) {
      report(route, 'inquiry selections must not create crawlable query variants');
    }
    if (target.hash.startsWith('#inquiry?')) {
      report(route, 'static inquiry links need a working #inquiry anchor before hydration');
    }
    const data = anchor.match(/\sdata-inquiry="([^"]*)"/i);
    if (!data) continue;
    inquiryLinks++;
    const selection = new URLSearchParams(data[1].replaceAll('&amp;', '&'));
    if (selection.get('buyer') === 'support') hasSupportLink = true;
    if (target.pathname !== (expectedLanguage === 'fr' ? '/fr/' : '/') || target.search || target.hash !== '#inquiry'
      || !selection.get('productName') || !selection.get('category') || selection.get('source') !== route) {
      report(route, 'inquiry link must preserve the source, language, topic and category');
    }
  }
  if (!inquiryLinks) report(route, 'missing contextual inquiry link');
  if (expectedGuideRoutes.includes(route) && !watchPages.has(route) && !hasSupportLink) {
    report(route, 'setup and troubleshooting guides need a direct technical support link');
  }
  const hero = html.match(/<main[^>]*>[\s\S]*?<\/section>/i)?.[0] ?? '';
  if (route === '/' || route === '/fr/') {
    if (!html.includes('id="inquiry"')) report(route, 'missing inquiry anchor');
    for (const slug of expectedSolutions) {
      if (!html.includes('href="/solutions/' + slug + '/"')) report(route, 'missing solution link ' + slug);
    }
  }
  if (quoteOnlyModelRoutes.has(route)) {
    if (!/data-inquiry="[^"]*\bproduct=[^"&]+/.test(hero) || !hero.includes('href="/specs/')) {
      report(route, 'model hero needs a product-specific inquiry link and datasheet');
    }
  }
  const htmlLanguage = html.match(/<html[^>]*\slang=["']([^"']+)["']/i)?.[1];
  if (htmlLanguage !== expectedLanguage) {
    report(route, `html lang should be ${expectedLanguage}, received ${htmlLanguage ?? 'missing'}`);
  }
  const titleMatches = [...html.matchAll(/<title>([\s\S]*?)<\/title>/gi)];
  if (titleMatches.length !== 1 || !titleMatches[0][1].trim()) {
    report(route, `expected one non-empty title, found ${titleMatches.length}`);
  } else {
    const title = titleMatches[0][1].trim();
    if (titles.has(title)) report(route, `duplicate title also used by ${titles.get(title)}`);
    titles.set(title, route);
  }

  const descriptionTags = [...html.matchAll(/<meta\s+[^>]*name=["']description["'][^>]*>/gi)].map((match) => match[0]);
  if (descriptionTags.length !== 1 || !extractAttribute(descriptionTags[0], 'content')?.trim()) {
    report(route, `expected one non-empty meta description, found ${descriptionTags.length}`);
  }

  const canonicalTags = [...html.matchAll(/<link\s+[^>]*rel=["']canonical["'][^>]*>/gi)].map((match) => match[0]);
  const canonical = canonicalTags.length === 1 ? extractAttribute(canonicalTags[0], 'href') : undefined;
  const expectedCanonical = new URL(route, SITE_URL).toString();
  if (canonicalTags.length !== 1 || canonical !== expectedCanonical) {
    report(route, `canonical should be ${expectedCanonical}, received ${canonical ?? 'missing'}`);
  } else {
    if (canonicals.has(canonical)) report(route, `duplicate canonical also used by ${canonicals.get(canonical)}`);
    canonicals.set(canonical, route);
  }

  const alternateTags = [...html.matchAll(/<link\s+[^>]*rel=["']alternate["'][^>]*>/gi)]
    .map((match) => match[0])
    .filter((tag) => extractAttribute(tag, 'hreflang'));
  const expectedPair = localizedRouteLookup.get(route);
  if (expectedPair) {
    const expectedAlternates = new Map([
      ['en', new URL(expectedPair.en, SITE_URL).toString()],
      ['fr', new URL(expectedPair.fr, SITE_URL).toString()],
      ['x-default', new URL(expectedPair.en, SITE_URL).toString()],
    ]);
    for (const [hreflang, href] of expectedAlternates) {
      const matches = alternateTags.filter(
        (tag) =>
          extractAttribute(tag, 'hreflang') === hreflang
          && extractAttribute(tag, 'href') === href,
      );
      if (matches.length !== 1) {
        report(route, `expected one ${hreflang} alternate to ${href}, found ${matches.length}`);
      }
    }
    if (alternateTags.length !== expectedAlternates.size) {
      report(route, `expected exactly ${expectedAlternates.size} hreflang alternates, found ${alternateTags.length}`);
    }
  } else if (alternateTags.some((tag) => extractAttribute(tag, 'hreflang') === 'fr')) {
    report(route, 'unmapped English page has an invented French alternate');
  }

  const h1Matches = [...html.matchAll(/<h1(?:\s[^>]*)?>[\s\S]*?<\/h1>/gi)];
  if (h1Matches.length !== 1) report(route, `expected one H1, found ${h1Matches.length}`);

  const jsonLdBlocks = [...html.matchAll(/<script\s+type=["']application\/ld\+json["']>([\s\S]*?)<\/script>/gi)];
  if (jsonLdBlocks.length === 0) report(route, 'missing JSON-LD');
  const parsedJsonLd = [];
  for (const [, json] of jsonLdBlocks) {
    try {
      parsedJsonLd.push(JSON.parse(json));
    } catch (error) {
      report(route, `invalid JSON-LD: ${error.message}`);
    }
  }

  // The current catalog has no published offer/review evidence. Do not reintroduce
  // ineligible Product markup, including nested nodes or alternate Product types.
  const allNodes = structuredNodes(parsedJsonLd);
  verifyCategoryAnswers(route, html, allNodes);
  await verifyWatchPage(route, html, allNodes);
  for (const node of allNodes) {
    const types = [node['@type']].flat();
    if (types.some((type) => ['Product', 'ProductGroup', 'ProductModel', 'IndividualProduct',
      'Offer', 'AggregateOffer', 'Review', 'AggregateRating'].includes(type))) {
      report(route, 'quote-only catalog must not emit product rich-result, offer or review markup without published evidence');
    }
  }
  if (quoteOnlyModelRoutes.has(route)) {
    const pageNodes = allNodes.filter((node) => node['@type'] === 'WebPage');
    const pageNode = pageNodes[0];
    if (pageNodes.length !== 1 || pageNode?.url !== expectedCanonical
      || pageNode?.['@id'] !== `${expectedCanonical}#webpage`
      || pageNode?.inLanguage !== (expectedLanguage === 'fr' ? 'fr-FR' : 'en')
      || !pageNode?.name || !pageNode?.description || !pageNode?.image?.length) {
      report(route, 'model page requires one canonical WebPage with language, name, description and image');
    }
    const breadcrumbs = allNodes.filter((node) => node['@type'] === 'BreadcrumbList');
    if (breadcrumbs.length !== 1 || breadcrumbs[0].itemListElement?.at(-1)?.item !== expectedCanonical) {
      report(route, 'model page requires breadcrumbs ending at its canonical URL');
    }
    if (allNodes.some((node) => node['@id'] === `${expectedCanonical}#product`)) {
      report(route, 'model page must not retain a dangling product entity reference');
    }
  }

  if (route.startsWith('/fr/')) {
    const graphNodes = parsedJsonLd.flatMap((block) =>
      Array.isArray(block?.['@graph']) ? block['@graph'] : [block],
    );
    const pageNode = graphNodes.find((node) =>
      ['WebPage', 'CollectionPage'].includes(node?.['@type']),
    );
    if (pageNode?.inLanguage !== 'fr-FR') {
      report(route, 'French webpage JSON-LD must declare inLanguage fr-FR');
    }
    if (!/<meta\s+[^>]*name=["']robots["'][^>]*content=["']index,\s*follow["']/i.test(html)) {
      report(route, 'French page must be index,follow under the owner-authorized release');
    }
    for (const englishHeading of [
      'Verified specifications',
      'Request a quote',
      'Back to',
      'Published specifications',
      'View product details',
    ]) {
      if (html.includes(`>${englishHeading}<`)) {
        report(route, `contains English-only UI heading: ${englishHeading}`);
      }
    }
  }

  if (/href=["']#["']/i.test(html)) report(route, 'contains placeholder href="#"');
  for (const pattern of forbiddenClaims) {
    if (pattern.test(html)) report(route, `contains unsupported claim matching ${pattern}`);
  }

  const localReferences = [...html.matchAll(/(?:href|src)=["'](\/(?!\/)[^"']*)["']/gi)].map((match) => match[1]);
  for (const reference of new Set(localReferences)) {
    if (reference.startsWith('/_next/')) continue;
    const target = routeTarget(reference);
    if (!(await exists(target))) report(route, `broken local reference ${reference}`);
  }
}

for (const slug of expectedProductSlugs) {
  const file = path.join(OUT_DIR, 'products', slug, 'index.html');
  if (!(await exists(file))) failures.push(`missing expected product route /products/${slug}/`);
}
for (const slug of expectedSolutions) {
  const file = path.join(OUT_DIR, 'solutions', slug, 'index.html');
  if (!(await exists(file))) failures.push(`missing expected solution route /solutions/${slug}/`);
}
for (const slug of expectedFrenchSlugs) {
  const file = path.join(OUT_DIR, 'fr', 'produits', slug, 'index.html');
  if (!(await exists(file))) failures.push(`missing expected French route /fr/produits/${slug}/`);
}

const sitemap = await readFile(path.join(OUT_DIR, 'sitemap.xml'), 'utf8');
verifyVideoSitemap(sitemap);
if (!sitemap.includes('xmlns:xhtml="http://www.w3.org/1999/xhtml"')) {
  failures.push('sitemap is missing the XHTML namespace');
}
const sitemapUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
for (const page of pages) {
  const url = new URL(page.route, SITE_URL).toString();
  const occurrences = sitemapUrls.filter((candidate) => candidate === url).length;
  if (occurrences !== 1) failures.push(`sitemap contains ${occurrences} entries for ${url}`);
}
const inspectionUrls = new Set(parseInspectionUrls());
if (inspectionUrls.size !== sitemapUrls.length || sitemapUrls.some(url => !inspectionUrls.has(url))) {
  failures.push('Default Search Console inspection targets must cover the exported sitemap exactly.');
}
if (sitemapUrls.length !== pages.length) {
  failures.push(`sitemap has ${sitemapUrls.length} URLs but export has ${pages.length} public HTML pages`);
}
if (sitemapUrls.length !== expectedPageCount) {
  failures.push(`expected exactly ${expectedPageCount} sitemap URLs, received ${sitemapUrls.length}`);
}

const sitemapEntries = [...sitemap.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((match) => match[1]);
const pageModified = validatePageModified(
  JSON.parse(await readFile(path.resolve('data/page-modified.json'), 'utf8')),
  pages.map(page => page.route),
);
for (const entry of sitemapEntries) {
  const loc = entry.match(/<loc>([^<]+)<\/loc>/)?.[1];
  if (!loc) {
    failures.push('sitemap contains a URL entry without loc');
    continue;
  }
  const route = new URL(loc).pathname;
  const modifiedTags = [...entry.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)];
  const expectedModified = pageModified[route];
  if (expectedModified ? modifiedTags.length !== 1 || modifiedTags[0][1] !== expectedModified : modifiedTags.length !== 0) {
    failures.push(`sitemap ${loc} has a missing or incorrect significant-modification date`);
  }
  const pair = localizedRouteLookup.get(route);
  const alternateTags = [...entry.matchAll(/<xhtml:link\s+[^>]*\/>/g)].map((match) => match[0]);

  if (!pair) {
    if (alternateTags.length !== 0) {
      failures.push(`unmapped sitemap entry ${loc} contains hreflang alternates`);
    }
    continue;
  }

  const expectedAlternates = new Map([
    ['en', new URL(pair.en, SITE_URL).toString()],
    ['fr', new URL(pair.fr, SITE_URL).toString()],
    ['x-default', new URL(pair.en, SITE_URL).toString()],
  ]);
  for (const [hreflang, href] of expectedAlternates) {
    const count = alternateTags.filter(
      (tag) =>
        extractAttribute(tag, 'hreflang') === hreflang
        && extractAttribute(tag, 'href') === href,
    ).length;
    if (count !== 1) {
      failures.push(`sitemap ${loc} has ${count} ${hreflang} alternates to ${href}`);
    }
  }
  if (alternateTags.length !== expectedAlternates.size) {
    failures.push(`sitemap ${loc} has ${alternateTags.length} alternate links instead of 3`);
  }
}

const robots = await readFile(path.join(OUT_DIR, 'robots.txt'), 'utf8');
if (!robots.includes('Sitemap: https://calinmeters.com/sitemap.xml')) {
  failures.push('robots.txt does not reference the absolute production sitemap');
}

if (failures.length > 0) {
  console.error(`SEO verification failed with ${failures.length} issue(s):`);
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log(`SEO verification passed: ${pages.length} HTML pages, ${sitemapUrls.length} sitemap URLs, ${watchPages.size} watch pages, ${localizedRoutePairs.length} reciprocal locale pairs.`);
