import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { JsonLd } from '@/components/JsonLd';
import { Breadcrumbs } from '@/components/catalog/Breadcrumbs';
import { QuoteLink } from '@/components/catalog/QuoteLink';
import { GprsSetupVideo } from '@/components/guides/GprsSetupVideo';
import { getProductById } from '@/lib/catalog';
import { absoluteUrl, site } from '@/lib/site';
import { buyerGuides } from '@/data/buyer-guides';

const path = buyerGuides.gprs.href;
const title = 'CA168-CS23 GPRS Meter and CIU Setup Guide';
const description = 'Set up the CA168-CS23 SIM module, power the matching CIU, check the data connection and confirm the meter balance after a token recharge.';
const product = getProductById('ca168-gprs')!.product;
const productHref = `/products/${product.slug}/`;
const steps = [
  {
    id: 'sim-module', number: '01', title: 'Prepare and install the SIM module',
    intro: 'Have a qualified installer isolate the electricity supply before opening the communication-module compartment. Keep the module and SIM dry.',
    points: [
      'The CA168-CS23 module shown here sits under the upper cover. Remove the cover and lift out the module carefully, protecting its connector.',
      'Find the SIM slot on the side of the module. Check the SIM size and orientation marked on the module, and insert the card without force.',
      'Seat the module securely and refit the cover before the installer restores power. Leave terminal covers and seals to the authorized installation procedure.',
    ],
  },
  {
    id: 'connection', number: '02', title: 'Check the meter connection',
    intro: 'Check both links: the cellular connection sends meter data to the platform, while the CIU communicates with the meter locally.',
    points: [
      'The fitted cellular module needs a compatible network, coverage and an active data service. Agree responsibility for the SIM, data allowance and communication settings with the operator or installer.',
      'In CALIN HES versions with GPRS Online Status, find the intended meter and check its status and latest reading timestamp.',
      'If the meter is offline, have the operator or installer check data service, coverage and communication settings before using remote reading or token delivery.',
      'For a reading task, check the final result and timestamp, then compare the returned reading with the meter display.',
    ],
  },
  {
    id: 'ciu-power', number: '03', title: 'Power the CIU shown in the video',
    intro: 'This CIU uses two AAA batteries or USB Type-C power. Match your CIU model and power rating to its supplied instructions.',
    points: [
      'For battery power, open the user-accessible rear battery cover, insert two AAA batteries following the marked polarity, and refit the cover.',
      'For USB power, connect the Type-C cable to the supplied compatible adapter or a compatible USB power bank.',
      'Type-C supplies operating power to this CIU; it does not charge an internal battery.',
      'Keep the CIU powered while entering a token and confirm that it is configured to communicate with the intended meter.',
    ],
  },
  {
    id: 'recharge', number: '04', title: 'Check the purchase, then enter the token',
    intro: 'An authorized vending operator creates credit for a specific meter. Interface menus, tariffs, taxes and payment methods depend on the installed system and project settings.',
    points: [
      'Before authorizing a purchase, check the meter identity and electricity meter type, payment amount, deductions and issued energy units. Use the project’s approved vending procedure.',
      'Keep the receipt or transaction reference. For manual STS entry, use all 20 digits of the token issued for that meter, including leading zeros.',
      'Enter the token on the configured CIU or the applicable meter keypad and use its Enter/confirm key. Wait for the actual meter response, then check the local balance using the supplied instructions.',
      'If a token is rejected, record the exact message and verify the digits, intended meter and whether it was already entered. Ask the operator to check the transaction before making configuration changes.',
    ],
  },
  {
    id: 'verify-result', number: '05', title: 'Verify the actual recharge result',
    intro: 'Finish each recharge by checking the response and balance at the meter.',
    points: [
      'For remote delivery, check the token task’s final result. Pending or Stand By means the task is still waiting; check connectivity if the meter is offline.',
      'Compare the intended meter, transaction reference, issued units and local balance before and after, allowing for consumption and configured deductions during the interval.',
      'Record the times, units and result. If the platform and meter disagree, save both readings and contact the project technician. Mark missing readings as unknown.',
    ],
  },
];

export const metadata: Metadata = {
  title, description,
  alternates: { canonical: path, languages: {} },
  robots: { index: true, follow: true },
  openGraph: { title, description, url: absoluteUrl(path), type: 'website', images: [{ url: absoluteUrl(product.image), alt: 'CA168-CS23 GPRS electricity meter' }] },
  twitter: { card: 'summary_large_image', title, description, images: [absoluteUrl(product.image)] },
};

export default function GprsMeterGuidePage() {
  const url = absoluteUrl(path);
  return <>
    <Navbar />
    <JsonLd data={{ '@context': 'https://schema.org', '@graph': [
      { '@type': 'WebPage', '@id': `${url}#webpage`, url, name: title, description, inLanguage: 'en', isPartOf: { '@id': `${site.url}/#website` } },
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: site.url },
        { '@type': 'ListItem', position: 2, name: 'CA168-CS23', item: absoluteUrl(productHref) },
        { '@type': 'ListItem', position: 3, name: 'GPRS and CIU setup guide', item: url },
      ] },
    ] }} />
    <main className="bg-white">
      <section className="border-b border-slate-200 bg-gradient-to-br from-slate-50 via-white to-primary-50">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'CA168-CS23', href: productHref }, { label: 'GPRS and CIU setup guide' }]} />
          <div className="mt-8 max-w-4xl">
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary-700">SIM, CIU and recharge guide</p>
            <h1 className="mt-3 text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl">CA168-CS23: GPRS setup and CIU use</h1>
            <p className="mt-6 text-lg leading-8 text-slate-700">Find the SIM-module compartment, power the customer interface unit (CIU), and check the meter balance after a recharge.</p>
            <p className="mt-4 text-sm leading-7 text-slate-600">For the CA168-CS23 meter and the CIU shown below. Use the installation instructions supplied with your meter, module and CIU.</p>
          </div>
          <nav aria-label="On this guide" className="mt-7 flex flex-wrap gap-3 text-sm font-semibold text-primary-800">
            <a href="#setup-video" className="inline-flex min-h-11 items-center rounded-lg bg-primary-700 px-4 py-2 text-white hover:bg-primary-800">Watch setup video</a>
            <a href="#recharge" className="inline-flex min-h-11 items-center rounded-lg border border-slate-300 bg-white px-4 py-2">Recharge steps</a>
            <a href="#verify-result" className="inline-flex min-h-11 items-center rounded-lg border border-slate-300 bg-white px-4 py-2">Check the result</a>
          </nav>
        </div>
      </section>
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <section id="setup-video" aria-labelledby="setup-video-heading" className="scroll-mt-24">
          <h2 id="setup-video-heading" className="text-3xl font-bold text-slate-950">See the SIM layout and CIU power options</h2>
          <p className="mb-6 mt-4 max-w-4xl leading-7 text-slate-600">Have a qualified installer carry out the SIM work with the electricity supply isolated. Use the matching installation instructions and the markings on the supplied module.</p>
          <GprsSetupVideo />
        </section>
        <div className="mt-12 grid gap-10 lg:grid-cols-[0.3fr_0.7fr]">
          <aside>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 lg:sticky lg:top-24">
              <h2 className="text-lg font-bold text-slate-950">Step-by-step text guide</h2>
              <nav aria-label="Setup steps"><ol className="mt-4 space-y-3">{steps.map(step => <li key={step.id}><a className="inline-flex min-h-11 items-center gap-3 text-sm font-semibold leading-6 text-primary-800 underline decoration-primary-200 underline-offset-4" href={`#${step.id}`}><span className="font-mono text-slate-500">{step.number}</span>{step.title}</a></li>)}</ol></nav>
              <Link href={productHref} className="mt-6 inline-flex text-sm font-semibold text-primary-700 underline">View the CA168-CS23 specification</Link>
            </div>
          </aside>
          <div className="divide-y divide-slate-200">{steps.map(step => <section key={step.id} id={step.id} className="scroll-mt-24 pb-10 pt-10 first:pt-0">
            <p className="font-mono text-sm font-semibold text-primary-700">STEP {step.number}</p>
            <h2 className="mt-2 text-2xl font-bold text-slate-950 sm:text-3xl">{step.title}</h2>
            <p className="mt-4 leading-7 text-slate-700">{step.intro}</p>
            <ol className="mt-5 list-decimal space-y-4 pl-5 text-sm leading-7 text-slate-600">{step.points.map(point => <li key={point} className="pl-2">{point}</li>)}</ol>
            {step.id === 'recharge' && (
              <p className="mt-5 leading-7 text-slate-700">
                Watch a <Link className="font-semibold text-primary-800 underline" href="/guides/how-to-top-up-ca168-prepaid-electricity-meter/">CA168 keypad example</Link> or
                review <Link className="font-semibold text-primary-800 underline" href="/guides/sts-token-rejected/">three checks for a rejected token</Link>. Use the balance code supplied for your own model and utility.
              </p>
            )}
          </section>)}</div>
        </div>
        <section className="mt-4 rounded-2xl border border-primary-100 bg-primary-50 p-6 sm:p-8">
          <h2 className="text-2xl font-bold text-slate-950">If the result is unclear, keep a short record</h2>
          <p className="mt-4 max-w-4xl leading-7 text-slate-700">Record the full meter and CIU model, displayed message, transaction or task reference, local readings, units and observation times. Share necessary identifiers privately with your operator or supplier; do not publish passwords, keys or full recharge tokens.</p>
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
            <QuoteLink topic="CA168-CS23 GPRS meter and CIU setup" category="electricity" productId="ca168-gprs"
              buyer="support" context="gprs_guide_support" label="Get CA168-CS23 setup support" />
            <a href={`mailto:${site.email}?subject=CA168-CS23%20setup%20support`} className="inline-flex min-h-11 items-center font-semibold text-primary-800 underline">Email technical support</a>
          </div>
        </section>
        <nav aria-label="Related metering guides" className="mt-10 flex flex-wrap gap-x-6 gap-y-3 border-t border-slate-200 py-8 text-sm font-semibold text-primary-700">
          <Link className="underline underline-offset-4" href={productHref}>CA168-CS23 product details</Link>
          <Link className="underline underline-offset-4" href="/products/sts-prepaid-electricity-meter/">Compare electricity meters</Link>
          <Link className="underline underline-offset-4" href="/guides/ca168-standalone-vs-gprs-vs-lorawan/">CA168 standalone, GPRS and LoRaWAN comparison</Link>
          <Link className="underline underline-offset-4" href="/solutions/solar-mini-grid-metering/">Solar mini-grid metering</Link>
        </nav>
      </div>
    </main>
    <Footer />
  </>;
}
