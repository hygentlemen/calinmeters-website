import routes from '@/data/i18n-routes.json';
import { site } from '@/lib/site';

// Worker product IDs are limited to the meter catalog.
const families = new Map([
  ['ca168-lorawan', 'electricity'], ['ca168-gprs', 'electricity'],
  ['ca168-sts', 'electricity'], ['ca368-gprs', 'electricity'],
  ['ca368-sts', 'electricity'], ['ct-meter', 'electricity'],
  ['water-multi-jet-plastic', 'water'], ['water-multi-jet-brass', 'water'],
  ['water-ultrasonic', 'water'], ['ca768-lorawan', 'gas'],
]);

const accessories = new Set(['ciu', 'dcu', 'gateway']);

export function workerProductId(product: string) {
  return families.has(product) ? product : '';
}

const categories = new Set(['electricity', 'water', 'gas', 'ami', 'project']);
const roles = new Set([
  'mini_grid', 'utility_tender', 'manufacturing_partner', 'water_utility',
  'community_water', 'property', 'integrator', 'distribution', 'local_supply',
  'service_partner', 'support', 'property_water', 'water_integrator',
  'pipeline_gas', 'community_gas', 'payg_gas', 'distributor', 'engineering_company',
  'utility', 'property_operator', 'industrial', 'other',
]);
const paths = new Set([
  '/guides/multi-jet-vs-ultrasonic-prepaid-water-meter/',
  '/guides/ca168-standalone-vs-gprs-vs-lorawan/',
  '/guides/single-phase-vs-three-phase-prepaid-electricity-meter/',
  '/guides/20-digits-calin-prepaid-metering/',
  '/guides/split-vs-integrated-prepaid-electricity-meter/',
  '/guides/how-to-top-up-ca168-prepaid-electricity-meter/',
  '/guides/sts-token-rejected/',
  '/specs/dcu/CAL-II03.pdf',
  '/specs/gateway/CAL-025.pdf',
  '/specs/energy-meter/CA168-GPRS.pdf',
  '/specs/energy-meter/CA168-L01.pdf',
  '/specs/energy-meter/CA168-LoRaWAN.pdf',
  '/specs/energy-meter/CA368-GPRS.pdf',
  '/specs/energy-meter/CA368-STS.pdf',
  '/specs/energy-meter/CA368-Z04.pdf',
  '/specs/gas-meter/CA768-LoRaWAN.pdf',
  '/specs/water-meter/Multi-Jet-Brass.pdf',
  '/specs/water-meter/Multi-Jet-Plastic.pdf',
  '/specs/water-meter/Ultrasonic.pdf',
  ...routes.flatMap(({ en, fr }) => [en, fr]),
  '/products/ca768-lorawan-sts-prepaid-gas-meter/',
  '/products/ct-operated-electricity-meter/',
  '/products/sts-prepaid-gas-meter/',
  '/guides/ca168-cs23-gprs-meter-and-ciu/',
  '/guides/water-meter-and-ciu-troubleshooting/',
  '/solutions/oem-skd-ckd-meter-manufacturing/',
  '/solutions/solar-mini-grid-metering/',
  '/solutions/lorawan-prepaid-water-metering/',
  '/solutions/sts-vending-system-api/',
]);

function sourcePath(input: string, fallback: string) {
  try {
    const url = new URL(input || fallback, site.url);
    const path = paths.has(url.pathname) ? url.pathname : url.pathname + '/';
    if ([site.url, 'https://www.calinmeters.com'].includes(url.origin)
      && !url.username && !url.password && paths.has(path)) return path;
  } catch {
    // A malformed link should never block a request.
  }
  return paths.has(fallback) ? fallback : '/';
}

export const inquiryFragment = '#inquiry?';

// Keep the current selection while the buyer visits other sections of the
// same page. No storage, cross-tab sharing or persistence after unmount.
const activeSelection = new WeakMap<Window, URLSearchParams>();

function selectionParams() {
  const { hash, search } = window.location;
  if (hash.startsWith(inquiryFragment)) return new URLSearchParams(hash.slice(inquiryFragment.length));
  // Existing bookmarks and links in downloaded datasheets still use queries.
  return activeSelection.get(window) ?? new URLSearchParams(search);
}

export function showInquiry() {
  const target = document.getElementById('inquiry');
  target?.scrollIntoView?.({ block: 'start' });
  target?.focus({ preventScroll: true });
}

export function observeInquirySelection(apply: () => void) {
  const current = window;
  function select() {
    if (!current.location.hash.startsWith(inquiryFragment)) return;
    activeSelection.set(current, selectionParams());
    apply();
    showInquiry();
  }
  if (current.location.hash.startsWith(inquiryFragment)) select();
  else apply();
  current.addEventListener('hashchange', select);
  return () => {
    current.removeEventListener('hashchange', select);
    activeSelection.delete(current);
  };
}

export function inquiryContext(locale: 'en' | 'fr') {
  const params = selectionParams();
  const path = sourcePath(params.get('source') || '', window.location.pathname);
  const product = params.get('product') || '';
  const category = params.get('category') || '';
  const buyer = params.get('buyer') || '';
  return {
    source_page: path,
    interface_language: locale,
    product_id: families.has(product) || accessories.has(product) ? product : 'not_selected',
    product_category: families.get(product) || (accessories.has(product) ? 'ami' : categories.has(category) ? category : 'not_selected'),
    buyer_type: roles.has(buyer) ? buyer : 'not_selected',
  };
}

export function inquiryName() {
  const name = selectionParams().get('productName') || '';
  if (name && name.length <= 200) return name;
  const id = inquiryContext('en').product_id;
  return accessories.has(id) ? id.toUpperCase() : '';
}
