import pageModified from '../data/page-modified.json' with { type: 'json' };

const origin = 'https://calinmeters.com';

// The production build checks the route registry against the exported sitemap.
// A manual inspection can still select a small set, including a legacy URL.
export function parseInspectionUrls(value) {
  const candidates = value
    ? value.split(/[\n,]/).map((item) => item.trim()).filter(Boolean)
    : Object.keys(pageModified).map((route) => {
      const url = new URL(route, origin);
      if (url.origin !== origin || url.pathname !== route || !route.endsWith('/')) {
        throw new Error('Unexpected inspection route in the page registry.');
      }
      return url.href;
    });
  if (candidates.length === 0) throw new Error('GSC_INSPECTION_URLS does not contain any URLs.');
  return [...new Set(candidates.map((candidate) => new URL(candidate).href))];
}
