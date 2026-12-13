import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { JsonLd } from '@/components/JsonLd';
import { Breadcrumbs } from '@/components/catalog/Breadcrumbs';
import { InquiryCta } from '@/components/catalog/InquiryCta';
import { PageInquiry } from '@/components/catalog/PageInquiry';
import { ProductPdfLink } from '@/components/catalog/ProductPdfLink';
import { QuoteLink } from '@/components/catalog/QuoteLink';
import { CalinVideo } from '@/components/guides/CalinVideo';
import { Compare, GuideSection, guideLink } from '@/components/solutions/ProjectGuide';
import { buyerGuides } from '@/data/buyer-guides';
import { getProductById } from '@/lib/catalog';
import { absoluteUrl, productPath, site } from '@/lib/site';

const path = '/guides/split-vs-integrated-prepaid-electricity-meter/';
const url = absoluteUrl(path);
const title = 'Split vs. Integrated Prepaid Electricity Meters';
const description = 'Watch how to choose a built-in keypad or indoor CIU for a prepaid electricity meter. Compare CA168 and CA368 models, local links and remote reading options.';
const image = absoluteUrl('/media/calin/split.jpg');
const category = productPath('sts-prepaid-electricity-meter');
const inquiry = { category: 'electricity', topic: 'Split or integrated STS electricity meters and compatible CIUs' };
const breadcrumbs = [
  { label: 'Home', href: '/' },
  { label: 'Prepaid electricity meters', href: category },
  { label: 'Split vs. integrated', href: path },
];

const configurations = [
  {
    id: 'ca168-sts', service: 'Single phase',
    application: 'A home with a reachable meter and local STS recharge.',
    check: 'Use the built-in keypad or specify a compatible CIU for a separate indoor keypad.',
  },
  {
    id: 'ca168-lorawan', service: 'Single phase',
    application: 'A locked DIN-rail cabinet in an area with shared LoRaWAN coverage.',
    check: 'Confirm the CIU link to the home and test gateway coverage at the cabinet.',
  },
  {
    id: 'ca168-gprs', service: 'Single phase',
    application: 'Scattered homes where the operator needs cellular readings.',
    check: 'Choose the keypad arrangement, then check the cellular module, SIM and signal at the meter.',
  },
  {
    id: 'ca368-sts', service: 'Three phase',
    application: 'A shop using local tokens without a continuous data connection.',
    check: 'Check access to the built-in keypad or specify the optional CIU and its local link.',
  },
  {
    id: 'ca368-gprs', service: 'Three phase',
    application: 'Commercial premises that need remote readings over a cellular network.',
    check: 'Confirm the communication module and coverage. Add a matching CIU if the meter is inaccessible.',
  },
];

export const metadata: Metadata = {
  title, description,
  alternates: { canonical: path, languages: {} },
  robots: { index: true, follow: true },
  openGraph: { title, description, url, type: 'video.other', siteName: site.name, images: [{ url: image, alt: title }] },
  twitter: { card: 'summary_large_image', title, description, images: [image] },
};

export default function SplitMeterGuidePage() {
  return (
    <PageInquiry selection={inquiry}>
      <Navbar />
      <JsonLd data={{
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'WebPage', '@id': `${url}#webpage`, url, name: title, description, image: [image],
            inLanguage: 'en', isPartOf: { '@id': `${site.url}/#website` },
            mainEntity: { '@id': `${url}#video` },
            breadcrumb: { '@id': `${url}#breadcrumbs` },
          },
          {
            '@type': 'BreadcrumbList', '@id': `${url}#breadcrumbs`,
            itemListElement: breadcrumbs.map(({ label, href }, index) => ({
              '@type': 'ListItem', position: index + 1, name: label, item: absoluteUrl(href),
            })),
          },
        ],
      }} />
      <main>
        <div className="bg-gradient-to-br from-slate-50 via-white to-primary-50">
          <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
            <Breadcrumbs items={breadcrumbs} />
            <h1 className="mt-5 text-balance text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">{title}</h1>
            <p className="mt-4 max-w-4xl leading-7 text-slate-700 sm:text-lg sm:leading-8">
              Choose an integrated keypad if residents can reach the meter. For a pole or locked cabinet, choose a split setup with an indoor Customer Interface Unit (CIU). Decide separately whether the operator needs remote readings.
            </p>
            <section id="watch" aria-label={title} className="mt-6 scroll-mt-24">
              <CalinVideo id="split" watchPage />
            </section>
            <nav aria-label="Meter selection" className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
              <a href="#comparison" className={`py-2 ${guideLink}`}>Compare keypad options</a>
              <a href="#models" className={`py-2 ${guideLink}`}>Find a model</a>
              <QuoteLink {...inquiry} context="selection_guide" label="Request a meter recommendation" />
            </nav>
          </div>
        </div>
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <GuideSection id="comparison" title="Where will residents enter their 20-digit STS token?">
            <Compare headings={['Site check', 'Integrated keypad', 'Split meter with CIU']} rows={[
              ['Access', 'Residents enter the token and check credit on the meter itself.', 'Residents use an indoor keypad while the main meter stays in a protected location.'],
              ['Equipment', 'A reachable keypad and display are sufficient for local entry.', 'Match the CIU, its power supply and the local link to the meter configuration.'],
              ['Pilot test', 'Check that residents can read the display and verify the balance after a top-up.', 'Test token entry and a balance check from the planned indoor position with the cabinet closed.'],
            ]} />
            <h3 className="text-xl font-bold text-slate-950">Does a split meter need a SIM card?</h3>
            <p className="max-w-4xl">
              A local CIU link can use a cable, power line communication (PLC) or radio (RF), depending on the model. It does not need a SIM for local token entry. If the operator also needs remote readings, a cellular meter typically uses its own data service, while LoRaWAN meters share a gateway.
            </p>
            <p className="max-w-4xl">
              For example, a resident can enter a valid token from home even if the gateway is offline, provided the CIU can reach the meter. Buying a new token depends on the <Link href="/solutions/sts-vending-system-api/#transaction-flow" className={guideLink}>payment and vending service</Link>.
            </p>
          </GuideSection>
          <GuideSection id="models" title="Which CA168 or CA368 meter fits the site?">
            <p className="max-w-4xl">Start with the supply phase, voltage and maximum current. Then match the keypad position and reading method to each group of connections. See the <Link href={`${category}#meter-structure`} className={guideLink}>keypad and CIU diagrams</Link> to compare the layouts.</p>
            <ul className="divide-y divide-slate-200">
              {configurations.map(({ id, service, application, check }) => {
                const product = getProductById(id)?.product;
                if (!product?.slug || !product.model || !product.specs[0]) throw new Error(`Missing meter selection data for ${id}`);
                return (
                  <li key={id} className="grid gap-3 py-5 first:pt-0 sm:grid-cols-[12rem_1fr] lg:grid-cols-[12rem_1fr_auto] lg:items-center lg:gap-6">
                    <div>
                      <h3 className="text-lg"><Link href={productPath(product.slug)} className={guideLink}>{product.model}</Link></h3>
                      <p className="text-sm text-slate-600">{service}</p>
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900">{application}</p>
                      <p>{check}</p>
                    </div>
                    <div className="sm:col-start-2 lg:col-start-auto">
                      <ProductPdfLink productId={id} productName={product.name} href={product.specs[0].pdf} label={`${product.model} PDF`} />
                    </div>
                  </li>
                );
              })}
            </ul>
          </GuideSection>
          <div id="project-inquiry" className="scroll-mt-24 pb-10">
            <InquiryCta {...inquiry} label="Request a meter recommendation" description="Tell us the country, meter quantity, phase, maximum current and mounting location. For a split setup, include the distance to the indoor keypad, walls or metal barriers and any remote reading requirements." />
          </div>
          <nav aria-label="Related electricity meter guides" className="flex flex-wrap gap-x-6 gap-y-3 border-t border-slate-200 py-7 text-sm">
            <Link href={`${category}#comparison`} className={guideLink}>All prepaid electricity meters</Link>
            <Link href="/guides/how-to-top-up-ca168-prepaid-electricity-meter/" className={guideLink}>CA168 top-up demonstration</Link>
            <Link href="/guides/ca168-standalone-vs-gprs-vs-lorawan/" className={guideLink}>CA168 remote reading options</Link>
            <Link href="/guides/single-phase-vs-three-phase-prepaid-electricity-meter/" className={guideLink}>Single-phase vs. three-phase selection</Link>
            <Link href={buyerGuides.gprs.href} className={guideLink}>CA168-CS23 and CIU setup</Link>
            <Link href="/solutions/solar-mini-grid-metering/#meter-selection" className={guideLink}>Mini-grid meter selection</Link>
          </nav>
        </div>
      </main>
      <Footer />
    </PageInquiry>
  );
}
