import Link from 'next/link';
import type { ProductVariant } from '@/data/products';
import type { Locale } from '@/lib/i18n';

export function categoryName(slug: string) {
  return /water|eau/.test(slug) ? 'water' : slug.includes('gas') ? 'gas' : 'electricity';
}

export function modelLabel(product: ProductVariant, locale: Locale) {
  const model = product.model ?? product.name;
  const fr = locale === 'fr';
  if (product.id === 'water-multi-jet-plastic') return model + (fr ? ' (plastique)' : ' (Plastic)');
  if (product.id === 'water-multi-jet-brass') return model + (fr ? ' (laiton)' : ' (Brass)');
  return model;
}

const fit: Record<string, Record<Locale, string>> = {
  'ca168-sts': {
    en: 'Enter issued tokens on the built-in keypad without a permanent data connection.',
    fr: 'Saisie des jetons déjà émis sur le clavier intégré sans connexion permanente.',
  },
  'ca168-gprs': {
    en: 'Read meters remotely over a cellular network. Check coverage, module and SIM costs.',
    fr: 'Télérelève par réseau mobile. Vérifiez la couverture, le module et le coût de la carte SIM.',
  },
  'ca168-lorawan': {
    en: 'Mount on a DIN rail in a locked cabinet. Choose a compatible indoor CIU and plan LoRaWAN coverage separately.',
    fr: 'Pose sur rail DIN dans une armoire fermée. Choisissez une CIU intérieure compatible et vérifiez séparément la couverture LoRaWAN.',
  },
  'ca368-sts': {
    en: 'Direct connection for three-phase loads with local keypad recharge.',
    fr: 'Raccordement direct triphasé avec recharge locale au clavier.',
  },
  'ca368-gprs': {
    en: 'Direct connection for three-phase sites that need remote reading over GPRS.',
    fr: 'Raccordement direct triphasé avec télérelève par GPRS.',
  },
  'ct-meter': {
    en: 'For external current transformers. Specify the CT ratio and any external load control.',
    fr: 'Pour transformateurs de courant externes. Précisez le rapport de transformation et la commande de charge.',
  },
  'water-multi-jet-plastic': {
    en: 'Plastic multi-jet body for household connections with keypad access and LoRaWAN reading.',
    fr: 'Compteur multijet en plastique pour branchements domestiques avec clavier et relève LoRaWAN.',
  },
  'water-multi-jet-brass': {
    en: 'Choose brass for a metal body or pipe sizes up to DN50. Check keypad access and LoRaWAN coverage.',
    fr: 'Corps multijet en laiton pour les diamètres plus importants. Vérifiez l’accès au clavier et la couverture LoRaWAN.',
  },
  'water-ultrasonic': {
    en: 'Ultrasonic measurement for a wider flow range without moving measuring parts. Select the radio or cellular option.',
    fr: 'Mesure par ultrasons sur une plage de débits plus large, sans pièce de mesure mobile. Choisissez la liaison radio ou cellulaire.',
  },
};

export function buyerFit(product: ProductVariant, locale: Locale) {
  return fit[product.id]?.[locale] ?? product.description;
}

export function ProjectLinks({ category, locale, manufacturing = false }: {
  category: string;
  locale: Locale;
  manufacturing?: boolean;
}) {
  const fr = locale === 'fr';
  if (category === 'gas') return null;
  const links = category === 'water' ? [
    ['lorawan-prepaid-water-metering/#connectivity', fr ? 'Comparer les réseaux de télérelève' : 'Compare gateway and cellular reading'],
    ['lorawan-prepaid-water-metering/#water-pilot', fr ? 'Préparer un pilote' : 'Plan a community water pilot'],
  ] : [
    ['sts-vending-system-api/#integration', fr ? 'Intégrer le paiement mobile et la vente STS' : 'Connect mobile money and STS vending'],
    ['solar-mini-grid-metering/#meter-selection', fr ? 'Choisir les compteurs du mini-réseau' : 'Select meters for a mini-grid'],
    ...(manufacturing ? [['oem-skd-ckd-meter-manufacturing/#responsibilities', fr ? 'Comparer OEM, SKD et CKD' : 'Compare OEM, SKD and CKD supply']] : []),
  ];
  return <nav aria-label={fr ? 'Solutions en anglais' : 'Project solutions'} className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-1 text-sm">
    {fr && <span className="text-slate-600">Guides en anglais</span>}
    {links.map(([path, label]) => (
      <Link key={path} href={'/solutions/' + path} hrefLang="en" className="inline-flex min-h-11 items-center font-semibold text-primary-800 underline underline-offset-4 hover:text-primary-950">{label} →</Link>
    ))}
  </nav>;
}
