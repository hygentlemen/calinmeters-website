import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { JsonLd } from '@/components/JsonLd';
import { Breadcrumbs } from '@/components/catalog/Breadcrumbs';
import { InquiryCta } from '@/components/catalog/InquiryCta';
import { modelLabel } from '@/components/catalog/ModelChoice';
import { PageInquiry } from '@/components/catalog/PageInquiry';
import { ProductPdfLink } from '@/components/catalog/ProductPdfLink';
import { QuoteLink } from '@/components/catalog/QuoteLink';
import { CalinVideo } from '@/components/guides/CalinVideo';
import { Compare, GuideSection, guideLink } from '@/components/solutions/ProjectGuide';
import { buyerGuides } from '@/data/buyer-guides';
import videos from '@/data/calin-videos.json';
import { getProductById } from '@/lib/catalog';
import { absoluteUrl, productPath, site } from '@/lib/site';

const { title, description, path } = videos.water;
const url = absoluteUrl(path);
const image = absoluteUrl('/media/calin/water.jpg');
const category = productPath('sts-prepaid-water-meter');
const inquiry = { category: 'water', topic: 'CA568 prepaid water meter selection by pipe size and flow range' };
const breadcrumbs = [
  { label: 'Home', href: '/' },
  { label: 'Prepaid water meters', href: category },
  { label: 'Multi-jet vs. ultrasonic', href: path },
];

const configurations = [
  {
    id: 'water-multi-jet-plastic',
    application: 'Residential connections with a limited equipment budget',
    check: 'Consider the plastic body for cold water where the specified size and flow range fit. Check the pressure and installation position.',
  },
  {
    id: 'water-multi-jet-brass',
    application: 'A metal body or a DN32, DN40 or DN50 connection',
    check: 'For the DN40 example in the video, shortlist the brass version. Confirm the permanent flow and the required range ratio for that size.',
  },
  {
    id: 'water-ultrasonic',
    application: 'A DN20 connection with an R250 requirement',
    check: 'The ultrasonic model meets both selection criteria in this example. Check the available installation length and the project’s low and peak flows.',
  },
];

const questions = [
  {
    question: 'Can I specify DN40 and R250 on the same meter?',
    answer: 'None of the three configurations shown here lists both. The DN40 brass CA568-R01 offers R80 or R100 configurations. The R250 CA568-R22 range goes up to DN25. Send both requirements and the flow schedule for a technical review.',
  },
  {
    question: 'How do residents load prepaid water credit?',
    answer: 'Both meter families support STS prepayment. Residents enter the 20-digit token on the configured keypad or compatible Customer Interface Unit (CIU). For a covered meter pit, confirm where the resident can reach the keypad and test the local link with the lid closed.',
  },
  {
    question: 'Does choosing an ultrasonic meter determine how readings reach the office?',
    answer: 'Ultrasonic describes how the meter measures flow. For remote readings, the CA568-R22 offers gateway-based LoRaWAN or cellular options. The CA568-R01 can use LoRaWAN in a connected configuration. Confirm coverage at the meter, reporting frequency and platform compatibility.',
  },
];

export const metadata: Metadata = {
  title, description,
  alternates: { canonical: path, languages: {} },
  robots: { index: true, follow: true },
  openGraph: { title, description, url, type: 'video.other', siteName: site.name, images: [{ url: image, alt: title }] },
  twitter: { card: 'summary_large_image', title, description, images: [image] },
};

export default function WaterMeterGuidePage() {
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
              Start with the pipe size and flow range. For DN40, look at the brass CA568-R01 multi-jet meter. For DN20 with an R250 requirement, choose the CA568-R22 ultrasonic meter.
            </p>
            <section id="watch" aria-label={title} className="mt-6 scroll-mt-24">
              <CalinVideo id="water" watchPage />
            </section>
            <nav aria-label="Water meter selection" className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
              <a href="#comparison" className={`py-2 ${guideLink}`}>Compare sizes and flow</a>
              <a href="#models" className={`py-2 ${guideLink}`}>Models and datasheets</a>
              <a href="#questions" className={`py-2 ${guideLink}`}>Buyer questions</a>
              <QuoteLink {...inquiry} context="selection_guide" label="Request a water meter recommendation" />
            </nav>
          </div>
        </div>
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <GuideSection id="comparison" title="Which meter matches the pipe size and flow range?">
            <p className="max-w-4xl">The nominal size (DN) identifies the connection. Compare the permanent flow rate (Q3) and the required measuring range ratio (R) for that size. Two meters can fit a DN20 pipe and cover different flow ranges.</p>
            <Compare headings={['Selection criterion', 'CA568-R01 multi-jet', 'CA568-R22 ultrasonic']} rows={[
              ['Measuring principle', 'Mechanical measurement with a plastic or brass body.', 'Sound waves measure flow without moving measuring parts.'],
              ['Nominal sizes', 'Plastic and brass both cover DN15, DN20 and DN25. Brass also covers DN32, DN40 and DN50.', 'DN15, DN20 and DN25.'],
              ['Permanent flow Q3', 'Plastic models offer 2.5, 4 or 6.3 m³/h by size. The brass range spans 2.5 to 25 m³/h across six sizes.', '2.5, 4 or 6.3 m³/h depending on size.'],
              ['Range ratio', 'R80 or R100 depending on configuration.', 'R250.'],
            ]} />
          </GuideSection>
          <GuideSection id="models" title="Three CA568 configurations and their datasheets">
            <ul className="divide-y divide-slate-200">
              {configurations.map(({ id, application, check }) => {
                const product = getProductById(id)?.product;
                if (!product?.slug || !product.model || !product.specs[0]) throw new Error(`Missing water meter selection data for ${id}`);
                const label = modelLabel(product, 'en');
                return (
                  <li key={id} className="grid gap-3 py-6 first:pt-0 sm:grid-cols-[14rem_1fr] lg:grid-cols-[14rem_1fr_auto] lg:items-center lg:gap-6">
                    <h3 className="text-lg"><Link href={productPath(product.slug)} className={guideLink}>{label}</Link></h3>
                    <div>
                      <p className="font-semibold text-slate-900">{application}</p>
                      <p>{check}</p>
                    </div>
                    <div className="flex flex-wrap items-start gap-3 sm:col-start-2 lg:col-start-auto lg:flex-col">
                      <ProductPdfLink productId={id} productName={product.name} href={product.specs[0].pdf} label={`${label} PDF`} />
                      <QuoteLink productId={id} category="water" context="comparison" topic={label} label={`Quote ${label}`}
                        className={`inline-flex min-h-11 items-center text-sm ${guideLink}`} />
                    </div>
                  </li>
                );
              })}
            </ul>
          </GuideSection>
          <GuideSection id="questions" title="Buyer questions">
            <div className="max-w-4xl space-y-6">
              {questions.map(({ question, answer }) => (
                <div key={question}>
                  <h3 className="text-lg font-bold text-slate-950">{question}</h3>
                  <p className="mt-2">{answer}</p>
                </div>
              ))}
              <Link className={guideLink} href="/solutions/lorawan-prepaid-water-metering/#connectivity">Compare CIUs, gateways and cellular reading</Link>
            </div>
          </GuideSection>
          <div id="project-inquiry" className="scroll-mt-24 pb-10">
            <InquiryCta {...inquiry} label="Request a water meter recommendation" description="Share the country, quantity by pipe size, flow range, pressure and water temperature. Include any required body material, range ratio, keypad location and reporting interval." />
          </div>
          <nav aria-label="Related water meter guides" className="flex flex-wrap gap-x-6 gap-y-3 border-t border-slate-200 py-7 text-sm">
            <Link href={`${category}#comparison`} className={guideLink}>All prepaid water meters</Link>
            <Link href="/solutions/lorawan-prepaid-water-metering/#water-pilot" className={guideLink}>Plan a community water pilot</Link>
            <Link href={buyerGuides.troubleshooting.href} className={guideLink}>Water meter and CIU troubleshooting</Link>
          </nav>
        </div>
      </main>
      <Footer />
    </PageInquiry>
  );
}
