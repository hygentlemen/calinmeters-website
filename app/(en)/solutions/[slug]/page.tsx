import { CalinVideo } from '@/components/guides/CalinVideo';
import { PageInquiry } from '@/components/catalog/PageInquiry';
import type { Metadata } from 'next';
import Image from '@/components/StaticImage';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { JsonLd } from '@/components/JsonLd';
import { InquiryCta } from '@/components/catalog/InquiryCta';
import { BuyerInquiryLink } from '@/components/catalog/BuyerInquiryLink';
import { ManufacturingSelection, MiniGridSelection } from '@/components/solutions/SupplySelection';
import { VendingProject } from '@/components/solutions/VendingProject';
import { WaterProject } from '@/components/solutions/WaterProject';
import { ServiceSupport } from '@/components/ServiceSupport';
import { getFaqItemsByQuestions } from '@/data/faq';
import { documentedCertificates, solutionPages } from '@/data/solutions';
import { absoluteUrl, site } from '@/lib/site';

export const dynamicParams = false;
export function generateStaticParams() { return Object.keys(solutionPages).map(slug => ({ slug })); }
export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const page = solutionPages[params.slug];
  if (!page) return {};
  return { title: page.title, description: page.description, alternates: { canonical: `/solutions/${page.slug}/`, languages: {} }, robots: { index: true, follow: true }, openGraph: { title: page.title, description: page.description, url: absoluteUrl(`/solutions/${page.slug}/`), images: [{ url: absoluteUrl(page.image), alt: page.imageAlt }] } };
}

export default function SolutionPage({ params }: { params: { slug: string } }) {
  const page = solutionPages[params.slug];
  if (!page) notFound();
  const manufacturing = page.slug === 'oem-skd-ckd-meter-manufacturing';
  const miniGrid = page.slug === 'solar-mini-grid-metering';
  const water = page.slug === 'lorawan-prepaid-water-metering';
  const vending = page.slug === 'sts-vending-system-api';
  const faqs = getFaqItemsByQuestions(page.faqQuestions);
  const url = absoluteUrl(`/solutions/${page.slug}/`);
  return <PageInquiry selection={page.inquiry}>
    <Navbar />
    <JsonLd data={{ '@context': 'https://schema.org', '@graph': [
      { '@type': 'WebPage', '@id': `${url}#webpage`, url, name: page.h1, description: page.description, image: [absoluteUrl(page.image)], inLanguage: 'en', isPartOf: { '@id': `${site.url}/#website` } },
      { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: site.url }, { '@type': 'ListItem', position: 2, name: page.title, item: url }] },
      { '@type': 'FAQPage', mainEntity: faqs.map(faq => ({ '@type': 'Question', name: faq.question, acceptedAnswer: { '@type': 'Answer', text: faq.answer } })) },
    ] }} />
    <main>
      <section className="border-b border-slate-200 bg-gradient-to-br from-slate-50 to-primary-50">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-9 sm:px-6 sm:py-14 lg:grid-cols-[1.2fr_0.8fr] lg:gap-10 lg:px-8">
          <div>
            <Link href="/#solutions" className="text-sm font-semibold text-primary-700">Metering solutions</Link>
            <p className="mt-8 text-sm font-semibold uppercase tracking-wider text-primary-700">{page.eyebrow}</p>
            <h1 className="mt-4 text-balance text-3xl font-bold tracking-tight text-slate-950 sm:text-5xl">{page.h1}</h1>
            <p className="mt-5 leading-7 text-slate-700 sm:text-lg sm:leading-8">{page.answer}</p>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
              <BuyerInquiryLink {...page.inquiry} />
              <a href="#project-inquiry" className="py-2 font-semibold text-primary-700 underline underline-offset-4">Email or WhatsApp</a>
            </div>
          </div>
          <figure>
            <Image src={page.image} alt={page.imageAlt} width={1080} sizes="(min-width: 1280px) 550px, (min-width: 1024px) 44vw, 92vw" priority
              className={`w-full rounded-2xl bg-white shadow-lg ${vending ? 'h-auto' : water ? 'h-64 object-contain sm:h-[400px]' : 'h-64 object-cover sm:h-[420px]'}`} />
            <figcaption className="mt-3 text-xs leading-5 text-slate-500">{page.imageCaption}</figcaption>
          </figure>
        </div>
      </section>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <nav aria-label="On this page" className="flex flex-wrap gap-x-7 gap-y-1 py-4">
          {page.navigation.map(([target, label]) => <a key={target} href={`#${target}`} className="py-2 text-sm font-semibold text-primary-700 hover:underline">{label}</a>)}
        </nav>
        {water && <WaterProject />}
        {vending && <VendingProject />}
        {miniGrid && <MiniGridSelection inquiry={page.inquiry} />}
        {manufacturing && <ManufacturingSelection />}
        {manufacturing && <section className="grid items-center gap-8 border-t border-slate-200 py-10 md:grid-cols-2">
          <div>
            <h2 className="text-3xl font-bold text-slate-950">From token entry to the factory test bench</h2>
            <p className="mt-4 leading-7 text-slate-700">Watch the 45-second CALIN film. The production sequence starts at 00:31 and shows board inspection, calibration and finished meter testing.</p>
            <a href="#factory-quality-flow" className="mt-4 inline-flex min-h-11 items-center font-semibold text-primary-800 underline">See the production and quality checks →</a>
          </div>
          <CalinVideo id="brand" />
        </section>}
        {page.sections?.map(section => <section key={section.title} id={section.id} className="scroll-mt-24 border-t border-slate-200 py-10 sm:py-14">
          <h2 className="max-w-4xl text-3xl font-bold text-slate-950">{section.title}</h2>
          {section.intro && <p className="mt-4 max-w-4xl leading-7 text-slate-600">{section.intro}</p>}
          <div className="mt-8 grid gap-7 md:grid-cols-2">{section.items.map(item => <article key={item.title} className="border-l-2 border-primary-200 pl-5">
            <h3 className="text-xl font-bold text-slate-950">{item.title}</h3><p className="mt-3 leading-7 text-slate-600">{item.text}</p>
          </article>)}</div>
        </section>)}
        {miniGrid && <ServiceSupport />}
        {manufacturing && <section id="documentation" className="scroll-mt-24 border-t border-slate-200 py-14">
          <h2 className="text-3xl font-bold text-slate-950">Certifications and technical documents</h2>
          <p className="mt-4 max-w-4xl leading-7 text-slate-600">Contact us for certificates and technical documents relevant to your project.</p>
          <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{documentedCertificates.map(cert => <article key={cert.reference} className="rounded-xl border border-slate-200 p-5"><h3 className="text-lg font-bold text-slate-950">{cert.title}</h3><p className="mt-2 break-words text-xs text-slate-500">Certificate No.: <span className="font-mono">{cert.reference}</span></p><p className="mt-3 text-sm leading-6 text-slate-600">{cert.scope}</p><p className="mt-3 text-xs text-slate-500">{cert.validity}</p></article>)}</div>
        </section>}
        <section id="buyer-questions" className="scroll-mt-24 border-t border-slate-200 py-14"><h2 className="text-3xl font-bold text-slate-950">{vending ? 'Account access and buying questions' : 'Buyer questions'}</h2><div className="mt-7 space-y-4">{faqs.map(faq => <details key={faq.question} className="rounded-xl border border-slate-200 p-5"><summary className="cursor-pointer font-semibold text-slate-950">{faq.question}</summary><p className="mt-4 leading-7 text-slate-600">{faq.answer}</p></details>)}</div></section>
        <section id="project-inquiry" className="scroll-mt-24 pb-14"><InquiryCta {...page.inquiry} /></section>
        <nav aria-label="Related metering pages" className="flex flex-wrap gap-4 border-t border-slate-200 py-8 text-sm font-semibold text-primary-700"><Link href="/products/sts-prepaid-electricity-meter/">Electricity meters</Link><Link href="/products/sts-prepaid-water-meter/">Water meters</Link><Link href="/products/sts-prepaid-gas-meter/">Gas meters</Link>{Object.values(solutionPages).filter(p => p.slug !== page.slug).map(p => <Link key={p.slug} href={`/solutions/${p.slug}/`}>{p.title}</Link>)}</nav>
      </div>
    </main><Footer />
  </PageInquiry>;
}
