import { copyFile, readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { validatePageModified } from './page-modified.mjs';

const SITE_URL = 'https://calinmeters.com';
const OUT_DIR = path.resolve('out');
const videos = JSON.parse(await readFile(path.resolve('data/calin-videos.json'), 'utf8'));
const watchPages = new Map(Object.entries(videos).map(([key, film]) => [film.path, { key, ...film }]));
const localizedRoutePairs = JSON.parse(
  await readFile(path.resolve('data/i18n-routes.json'), 'utf8'),
);
const localizedRouteLookup = new Map(
  localizedRoutePairs.flatMap((pair) => [
    [pair.en, pair],
    [pair.fr, pair],
  ]),
);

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

function escapeXml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

function videoEntry(route) {
  // A secondary embed belongs to its own watch page in the sitemap.
  const film = watchPages.get(route);
  if (!film) return '';
  const fields = {
    thumbnail_loc: `${SITE_URL}/media/calin/${film.key}.jpg`,
    title: film.title,
    description: film.description,
    player_loc: `https://www.youtube-nocookie.com/embed/${film.youtube}`,
    duration: String(film.duration),
    publication_date: film.uploadDate,
  };
  return [
    '    <video:video>',
    ...Object.entries(fields).map(([name, value]) =>
      `      <video:${name}>${escapeXml(value)}</video:${name}>`,
    ),
    '    </video:video>',
  ].join('\n');
}

await copyFile(path.resolve('public/CNAME'), path.join(OUT_DIR, 'CNAME'));

const htmlFiles = await walk(OUT_DIR);
const routes = htmlFiles
  .filter((file) => file.endsWith('.html'))
  .map(routeFromHtml)
  .filter(Boolean)
  .sort((a, b) => (a === '/' ? -1 : b === '/' ? 1 : a.localeCompare(b)));

const pageModified = validatePageModified(
  JSON.parse(await readFile(path.resolve('data/page-modified.json'), 'utf8')),
  routes,
);

const urlEntries = routes
  .map((route) => {
    const pair = localizedRouteLookup.get(route);
    const alternates = pair
      ? [
          ['en', pair.en],
          ['fr', pair.fr],
          ['x-default', pair.en],
        ].map(([hreflang, href]) =>
          `    <xhtml:link rel="alternate" hreflang="${hreflang}" href="${escapeXml(new URL(href, SITE_URL).toString())}" />`,
        ).join('\n')
      : '';

    return [
      '  <url>',
      `    <loc>${escapeXml(new URL(route, SITE_URL).toString())}</loc>`,
      pageModified[route] ? `    <lastmod>${pageModified[route]}</lastmod>` : '',
      alternates,
      videoEntry(route),
      '  </url>',
    ].filter(Boolean).join('\n');
  })
  .join('\n');

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:video="http://www.google.com/schemas/sitemap-video/1.1"
        xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urlEntries}
</urlset>
`;

await writeFile(path.join(OUT_DIR, 'sitemap.xml'), sitemap, 'utf8');
console.log(`Postbuild complete: CNAME preserved and sitemap generated for ${routes.length} HTML pages.`);
