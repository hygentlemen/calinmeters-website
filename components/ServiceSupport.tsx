import { QuoteLink } from '@/components/catalog/QuoteLink';

export function ServiceSupport({ locale = 'en' }: { locale?: 'en' | 'fr' }) {
  const fr = locale === 'fr';
  const items = fr ? [
    ['Stock pour les mini-réseaux', 'Des produits pour mini-réseaux sont tenus en stock. Confirmez le modèle, la configuration et la quantité à réserver.'],
    ['Prestataire au Nigeria', 'Un prestataire de services est présent au Nigeria, avec le soutien technique direct du siège en Chine.'],
    ['Première réponse sous 2 h / 12 h', 'Notre siège en Chine apporte une première réponse sous 2 heures pendant ses heures de travail et sous 12 heures en dehors de ces horaires.'],
  ] : [
    ['Stock for mini-grid projects', 'Mini-grid products are kept in stock. Confirm the model, configuration and quantity to reserve for your rollout.'],
    ['Service provider in Nigeria', 'An existing Nigeria service provider works alongside direct technical support from our China headquarters.'],
    ['Initial response within 2 h / 12 h', 'Our China headquarters provides an initial response within 2 hours during its business hours and within 12 hours outside them.'],
  ];
  return <section aria-label={fr ? 'Stock et assistance technique' : 'Stock and technical support'} className="py-12">
    <div className="grid gap-6 md:grid-cols-3">{items.map(([title,text]) => <div key={title} className="rounded-xl border border-primary-100 bg-primary-50 p-6"><h2 className="text-xl font-bold text-primary-900">{title}</h2><p className="mt-3 text-sm leading-7 text-slate-700">{text}</p></div>)}</div>
    <p className="mt-5 text-sm leading-6 text-slate-600">{fr ? 'Nous développons notre réseau de prestataires dans d’autres pays. ' : 'We are developing service-provider cooperation in additional countries. '}<QuoteLink locale={locale} context="service_partner" buyer="service_partner"
      topic={fr ? 'Partenariat de services' : 'Service-provider cooperation'}
      label={fr ? 'Proposer des services techniques' : 'Discuss a service partnership'}
      className="font-semibold text-primary-700 underline" /></p>
    <div id="meter-support" className="mt-7 flex scroll-mt-24 flex-wrap items-center gap-x-6 gap-y-2 border-t border-slate-200 pt-5 text-sm">
      <h2 className="w-full text-xl font-bold text-slate-950">{fr ? 'Aide pour un compteur installé' : 'Help with an installed meter'}</h2>
      <a className="inline-flex min-h-11 items-center font-semibold text-primary-800 underline" href="/guides/ca168-cs23-gprs-meter-and-ciu/">{fr ? 'CA168-CS23 et CIU (anglais)' : 'CA168-CS23 meter and CIU setup'}</a>
      <a className="inline-flex min-h-11 items-center font-semibold text-primary-800 underline" href="/guides/water-meter-and-ciu-troubleshooting/">{fr ? 'Compteur d’eau et CIU (anglais)' : 'Water meter and CIU troubleshooting'}</a>
      <a className="inline-flex min-h-11 items-center font-semibold text-primary-800 underline" href="/guides/how-to-top-up-ca168-prepaid-electricity-meter/">{fr ? 'Recharge CA168 (anglais)' : 'CA168 top-up video'}</a>
      <a className="inline-flex min-h-11 items-center font-semibold text-primary-800 underline" href="/guides/sts-token-rejected/">{fr ? 'Jeton STS refusé (anglais)' : 'Why was my token rejected?'}</a>
      <QuoteLink locale={locale} context="meter_support" buyer="support" topic={fr ? 'Assistance pour un compteur installé' : 'Installed meter support'}
        label={fr ? 'Demander une assistance' : 'Request technical support'} />
    </div>
  </section>;
}
