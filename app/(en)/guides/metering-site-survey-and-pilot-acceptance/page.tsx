import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { JsonLd } from '@/components/JsonLd';
import { Breadcrumbs } from '@/components/catalog/Breadcrumbs';
import { PilotAcceptanceChecklist } from '@/components/guides/PilotAcceptanceChecklist';
import { absoluteUrl, site } from '@/lib/site';

const path = '/guides/metering-site-survey-and-pilot-acceptance/';
const title = 'Metering Site Survey and Pilot Acceptance Checklist';
const description = 'Plan a prepaid metering pilot with a site survey, device register, connectivity and credit checks, recovery evidence and a downloadable acceptance record.';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: path, languages: {} },
  robots: { index: true, follow: true },
  openGraph: { title, description, url: absoluteUrl(path), type: 'article', images: [{ url: absoluteUrl('/images/banners/banner-product.jpg'), alt: 'CalinMeters metering products' }] },
  twitter: { card: 'summary_large_image', title, description, images: [absoluteUrl('/images/banners/banner-product.jpg')] },
};

export default function PilotAcceptancePage() {
  const url = absoluteUrl(path);
  return <>
    <Navbar />
    <JsonLd data={{ '@context': 'https://schema.org', '@graph': [
      { '@type': 'WebPage', '@id': `${url}#webpage`, url, name: title, description, inLanguage: 'en', isPartOf: { '@id': `${site.url}/#website` } },
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: site.url },
        { '@type': 'ListItem', position: 2, name: 'Solar mini-grid metering', item: absoluteUrl('/solutions/solar-mini-grid-metering/') },
        { '@type': 'ListItem', position: 3, name: title, item: url },
      ] },
    ] }} />
    <main className="bg-white">
      <section className="border-b border-slate-200 bg-gradient-to-br from-slate-50 via-white to-primary-50">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Solar mini-grid metering', href: '/solutions/solar-mini-grid-metering/' }, { label: 'Site survey and pilot acceptance' }]} />
          <p className="mt-8 text-sm font-semibold uppercase tracking-[0.18em] text-primary-700">For project teams and field operators</p>
          <h1 className="mt-3 max-w-4xl text-4xl font-bold tracking-tight text-slate-950 sm:text-5xl">Agree the evidence before expanding your metering pilot</h1>
          <p className="mt-6 max-w-4xl text-lg leading-8 text-slate-700">Use a site survey and acceptance record to connect the proposed configuration with what your team actually observes. Record the meter identity, network conditions, credit results and recovery behaviour before deciding whether the pilot meets your agreed criteria.</p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a href="#pilot-acceptance-checklist" className="inline-flex min-h-12 items-center rounded-lg bg-primary-700 px-5 py-3 font-semibold text-white hover:bg-primary-800">Fill in the checklist</a>
            <a href="/downloads/metering-site-survey-and-pilot-acceptance.csv" download className="inline-flex min-h-12 items-center rounded-lg border border-primary-200 bg-white px-5 py-3 font-semibold text-primary-800 hover:bg-primary-50">Download blank CSV</a>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
        <section aria-labelledby="pilot-scope">
          <h2 id="pilot-scope" className="text-3xl font-bold text-slate-950">Start with the exact system you plan to install</h2>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            <article className="rounded-xl border border-slate-200 p-5"><h3 className="text-lg font-bold text-slate-950">Define the operating scope</h3><p className="mt-3 text-sm leading-7 text-slate-600">Record the application, installation types, sample selection, meter and CIU models, firmware, metering mode and approved tariff/configuration reference. A result for one configuration does not automatically cover another.</p></article>
            <article className="rounded-xl border border-slate-200 p-5"><h3 className="text-lg font-bold text-slate-950">Separate each communication link</h3><p className="mt-3 text-sm leading-7 text-slate-600">Distinguish the CIU-to-meter link, meter-to-gateway network and gateway-to-platform backhaul. Proprietary RF-LoRa and LoRaWAN are different network choices; PLC and direct cellular installations need their own survey and test plan.</p></article>
            <article className="rounded-xl border border-slate-200 p-5"><h3 className="text-lg font-bold text-slate-950">Agree measurable criteria</h3><p className="mt-3 text-sm leading-7 text-slate-600">Set reporting intervals, acceptable delay, coverage/read criteria, recovery time and observation period with the operator. Gateway quantity and coverage depend on the chosen devices, traffic and site conditions; a generic distance or device count is not an acceptance result.</p></article>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-slate-50 p-6 sm:p-8" aria-labelledby="pilot-sequence">
          <h2 id="pilot-sequence" className="text-2xl font-bold text-slate-950">Use the same sequence for each pilot</h2>
          <ol className="mt-5 grid gap-5 sm:grid-cols-2">
            <li><h3 className="font-bold text-slate-950">1. Pre-test the complete chain</h3><p className="mt-2 text-sm leading-7 text-slate-600">Before dispatch, check a representative meter, CIU and gateway configuration with the intended platform. Record the device mapping and baseline readings.</p></li>
            <li><h3 className="font-bold text-slate-950">2. Survey the actual positions</h3><p className="mt-2 text-sm leading-7 text-slate-600">Map candidate installation points and obstructions. Record power, mounting and backhaul conditions, then test connectivity at the positions that will actually be used.</p></li>
            <li><h3 className="font-bold text-slate-950">3. Compare observations with criteria</h3><p className="mt-2 text-sm leading-7 text-slate-600">Keep timestamps, units and evidence references. Check credit, data freshness and approved recovery tests. A missing reading is missing evidence; a task acknowledgement does not by itself prove a relay or valve moved.</p></li>
            <li><h3 className="font-bold text-slate-950">4. Resolve exceptions and sign off</h3><p className="mt-2 text-sm leading-7 text-slate-600">Assign an owner and retest date to each open item. Confirm training, configuration records and escalation responsibilities. Record the accepted scope and remaining limitations before wider rollout.</p></li>
          </ol>
          <p className="mt-6 border-t border-slate-200 pt-5 text-sm leading-7 text-slate-700">Installation, supply interruptions and meter/valve control tests require authorized personnel and the approved model-specific work instructions. Preserve the initial readings and fault records, and agree how normal operation will be restored.</p>
        </section>

        <PilotAcceptanceChecklist />

        <nav aria-label="Related project guidance" className="flex flex-wrap gap-x-6 gap-y-4 border-t border-slate-200 pt-8 text-sm font-semibold text-primary-700">
          <Link href="/solutions/solar-mini-grid-metering/">Solar mini-grid metering</Link>
          <Link href="/products/sts-prepaid-electricity-meter/">Electricity meter selection</Link>
          <Link href="/products/sts-prepaid-water-meter/">Water meter selection</Link>
          <Link href="/#contact">Discuss your project configuration</Link>
        </nav>
      </div>
    </main>
    <Footer />
  </>;
}
