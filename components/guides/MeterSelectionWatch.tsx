import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import Footer from '@/components/Footer';
import { JsonLd } from '@/components/JsonLd';
import Navbar from '@/components/Navbar';
import { Breadcrumbs } from '@/components/catalog/Breadcrumbs';
import { InquiryCta } from '@/components/catalog/InquiryCta';
import { PageInquiry } from '@/components/catalog/PageInquiry';
import { ProductPdfLink } from '@/components/catalog/ProductPdfLink';
import { QuoteLink } from '@/components/catalog/QuoteLink';
import { CalinVideo } from '@/components/guides/CalinVideo';
import { GuideSection, guideLink } from '@/components/solutions/ProjectGuide';
import videos from '@/data/calin-videos.json';
import { getProductById } from '@/lib/catalog';
import { absoluteUrl, productPath, site } from '@/lib/site';

type SelectionFilm = 'network' | 'phase';

interface SelectionProps {
  id: SelectionFilm;
  breadcrumb: string;
  summary: string;
  compareLabel: string;
  compareTitle: string;
  children: ReactNode;
  modelsTitle: string;
  models: { id: string; application: string; check: string }[];
  questions: { question: string; answer: ReactNode }[];
  inquiry: { topic: string; label: string; description: string };
}

const category = productPath('sts-prepaid-electricity-meter');

function filmDetails(id: SelectionFilm) {
  const film = videos[id];
  return { ...film, url: absoluteUrl(film.path), image: absoluteUrl(`/media/calin/${id}.jpg`) };
}

export function meterSelectionMetadata(id: SelectionFilm): Metadata {
  const { title, description, path, url, image } = filmDetails(id);
  return {
    title, description,
    alternates: { canonical: path, languages: {} },
    robots: { index: true, follow: true },
    openGraph: { title, description, url, type: 'video.other', siteName: site.name, images: [{ url: image, alt: title }] },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  };
}

export function MeterSelectionWatch({
  id, breadcrumb, summary, compareLabel, compareTitle, children, modelsTitle, models, questions, inquiry,
}: SelectionProps) {
  const { title, description, path, url, image } = filmDetails(id);
  const selection = { category: 'electricity', topic: inquiry.topic };
  const breadcrumbs = [
    { label: 'Home', href: '/' },
    { label: 'Prepaid electricity meters', href: category },
    { label: breadcrumb, href: path },
  ];

  return (
    <PageInquiry selection={selection}>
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
            <p className="mt-4 max-w-4xl leading-7 text-slate-700 sm:text-lg sm:leading-8">{summary}</p>
            <section id="watch" aria-label={title} className="mt-6 scroll-mt-24">
              <CalinVideo id={id} watchPage />
            </section>
            <nav aria-label="Meter selection" className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
              <a href="#comparison" className={`py-2 ${guideLink}`}>{compareLabel}</a>
              <a href="#models" className={`py-2 ${guideLink}`}>Models and datasheets</a>
              <a href="#questions" className={`py-2 ${guideLink}`}>Buyer questions</a>
              <QuoteLink {...selection} context="selection_guide" label={inquiry.label} />
            </nav>
          </div>
        </div>
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <GuideSection id="comparison" title={compareTitle}>{children}</GuideSection>
          <GuideSection id="models" title={modelsTitle}>
            <ul className="divide-y divide-slate-200">
              {models.map(({ id: productId, application, check }) => {
                const product = getProductById(productId)?.product;
                if (!product?.slug || !product.model || !product.specs[0]) throw new Error(`Missing meter selection data for ${productId}`);
                const ct = productId === 'ct-meter';
                return (
                  <li key={productId} className="grid gap-3 py-6 first:pt-0 sm:grid-cols-[12rem_1fr] lg:grid-cols-[12rem_1fr_auto] lg:items-center lg:gap-6">
                    <h3 className="text-lg"><Link href={productPath(product.slug)} className={guideLink}>{product.model}</Link></h3>
                    <div>
                      <p className="font-semibold text-slate-900">{application}</p>
                      <p>{check}</p>
                    </div>
                    <div className="flex flex-wrap items-start gap-3 sm:col-start-2 lg:col-start-auto lg:flex-col">
                      <ProductPdfLink productId={productId} productName={product.name} href={product.specs[0].pdf} label={`${product.model} PDF`} />
                      <QuoteLink productId={productId} category="electricity" context="comparison"
                        topic={ct ? `${product.model} CT metering and STS compatibility review` : product.model}
                        label={`${ct ? 'Review' : 'Quote'} ${product.model}`}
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
            </div>
          </GuideSection>
          <div id="project-inquiry" className="scroll-mt-24 pb-10">
            <InquiryCta {...selection} label={inquiry.label} description={inquiry.description} />
          </div>
          <nav aria-label="Related electricity meter guides" className="flex flex-wrap gap-x-6 gap-y-3 border-t border-slate-200 py-7 text-sm">
            {id === 'phase'
              ? <Link href={videos.network.path} className={guideLink}>Compare standalone, GPRS and LoRaWAN meters</Link>
              : <Link href={videos.phase.path} className={guideLink}>Choose single-phase or three-phase metering</Link>}
            <Link href={videos.split.path} className={guideLink}>Choose a built-in keypad or indoor CIU</Link>
            <Link href={`${category}#comparison`} className={guideLink}>All electricity meters</Link>
          </nav>
        </div>
      </main>
      <Footer />
    </PageInquiry>
  );
}
