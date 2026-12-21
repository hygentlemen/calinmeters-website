import Link from 'next/link';
import { QuoteLink } from '@/components/catalog/QuoteLink';
import type { Locale } from '@/lib/i18n';

export function BuyerRoutes({ locale = 'en' }: { locale?: Locale }) {
  const fr = locale === 'fr';
  const action = 'inline-flex min-h-11 items-center py-1 text-sm font-semibold text-primary-800 underline underline-offset-4 hover:text-primary-950';
  const projects = [
    ['solar-mini-grid-metering', fr ? 'Mini-réseaux' : 'Solar mini-grids'],
    ['lorawan-prepaid-water-metering', fr ? 'Eau et LoRaWAN' : 'LoRaWAN water networks'],
    ['sts-vending-system-api', fr ? 'Paiement mobile et API' : 'Mobile money and vending API'],
    ['oem-skd-ckd-meter-manufacturing', fr ? 'Fabrication OEM, SKD et CKD' : 'OEM, SKD and CKD'],
  ];
  return (
    <div className="border-y border-slate-200 bg-slate-50">
      <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
        <nav aria-label={fr ? 'Guides de projet' : 'Project guides'} className="flex flex-wrap items-center gap-x-6">
          <h2 className="mr-2 text-base font-bold text-slate-950">{fr ? 'Projets (en anglais)' : 'Project guides'}</h2>
          {projects.map(([path, label]) => (
            <Link key={path} hrefLang="en" prefetch={false} className={action} href={'/solutions/' + path + '/'}>
              {label}
            </Link>
          ))}
        </nav>
        <nav id="partners" aria-label={fr ? 'Achat et assistance' : 'Supply and support'} className="mt-1 flex scroll-mt-24 flex-wrap items-center gap-x-6 border-t border-slate-200 pt-1">
          <QuoteLink locale={locale} context="home_supply" buyer="local_supply" className={action}
            topic={fr ? 'Achat de compteurs dans mon pays' : 'Local meter supply in my country'}
            label={fr ? 'Trouver un fournisseur local' : 'Find a local supplier'} />
          <QuoteLink locale={locale} context="home_supply" buyer="distribution" className={action}
            topic={fr ? 'Partenariat de distribution' : 'Meter distribution partnership'}
            label={fr ? 'Devenir distributeur' : 'Become a distributor'} />
          <QuoteLink locale={locale} context="home_supply" buyer="service_partner" className={action}
            topic={fr ? 'Installation et maintenance' : 'Installation and maintenance partnership'}
            label={fr ? 'Proposer mes services techniques' : 'Offer installation or service'} />
          <a className={action} href="#meter-support">{fr ? 'Aide pour un compteur installé' : 'Help with an installed meter'}</a>
        </nav>
      </div>
    </div>
  );
}
