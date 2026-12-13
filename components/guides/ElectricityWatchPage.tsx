import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import Footer from '@/components/Footer';
import { JsonLd } from '@/components/JsonLd';
import Navbar from '@/components/Navbar';
import { Breadcrumbs } from '@/components/catalog/Breadcrumbs';
import { QuoteLink } from '@/components/catalog/QuoteLink';
import { buyerGuides } from '@/data/buyer-guides';
import { getProductById } from '@/lib/catalog';
import { absoluteUrl, productPath, site } from '@/lib/site';

const electricityPath = '/products/sts-prepaid-electricity-meter/';
const guides = {
  topup: {
    path: '/guides/how-to-top-up-ca168-prepaid-electricity-meter/',
    poster: '/media/calin/topup.jpg',
    title: 'How to Top Up a CA168 Prepaid Electricity Meter',
    crumb: 'CA168 top-up',
    description: 'Watch how to enter a 20-digit STS token on a CALIN CA168 keypad, confirm acceptance and check the remaining credit on the model shown.',
    heading: 'How to top up a CALIN CA168 prepaid electricity meter',
    answer: 'Match the meter number on your receipt, enter all 20 digits of the STS token in order and press Enter. On the keypad shown, look for “Accept” on the display.',
    section: 'How to check your remaining credit',
    details: [
      'The video shows 07 + Enter on this keypad only. Press 0, then 7, then the bottom-right key with the bent arrow to see the remaining credit.',
      'Keypad commands can differ across CA168 versions. For a separate customer interface unit (CIU), use the balance instructions supplied with your meter and CIU.',
    ],
    related: 'Token rejected? Check these three things',
    support: 'CA168 keypad and top-up support',
  },
  rejected: {
    path: '/guides/sts-token-rejected/',
    poster: '/media/calin/rejected.jpg',
    title: 'STS Electricity Token Rejected? 3 Checks to Make',
    crumb: 'Token rejected',
    description: 'Check the meter number, all 20 STS token digits and previous use before buying electricity again. See what your provider needs to trace the payment.',
    heading: 'Why was my prepaid electricity token rejected?',
    answer: 'For a 20-digit STS electricity token, check the meter number on the receipt, the order of the digits and whether the meter already accepted the token.',
    section: 'What to do before buying another token',
    details: [
      'If you mistyped a digit, enter the correct token for that meter. A token that was already accepted cannot add credit twice.',
      'If the meter number differs or the problem continues, note the exact display message. Give your electricity provider the meter number and transaction reference privately. Ask them to check the payment and token history.',
    ],
    related: 'Watch the CA168 top-up demonstration',
    support: 'Technical support for an STS electricity keypad',
  },
} as const;

type Guide = keyof typeof guides;

export function watchMetadata(id: Guide): Metadata {
  const { path, title, description, poster } = guides[id];
  const image = absoluteUrl(poster);
  return {
    title, description,
    alternates: { canonical: path, languages: {} },
    robots: { index: true, follow: true },
    openGraph: {
      title, description, url: absoluteUrl(path), type: 'video.other', siteName: site.name,
      images: [{ url: image, alt: title }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  };
}

export function ElectricityWatchPage({ id, children }: { id: Guide; children: ReactNode }) {
  const guide = guides[id];
  const url = absoluteUrl(guide.path);
  const related = guides[id === 'topup' ? 'rejected' : 'topup'];
  const crumbs = [
    { label: 'Home', href: '/' },
    { label: 'Electricity meters', href: electricityPath },
    { label: guide.crumb, href: guide.path },
  ];

  return (
    <>
      <Navbar />
      <JsonLd data={{ '@context': 'https://schema.org', '@graph': [
        {
          '@type': 'WebPage', '@id': `${url}#webpage`, url, inLanguage: 'en',
          name: guide.title, description: guide.description, image: absoluteUrl(guide.poster),
          isPartOf: { '@id': `${site.url}/#website` },
          breadcrumb: { '@id': `${url}#breadcrumbs` },
          mainEntity: { '@id': `${url}#video` },
        },
        {
          '@type': 'BreadcrumbList', '@id': `${url}#breadcrumbs`,
          itemListElement: crumbs.map(({ label, href }, index) => ({
            '@type': 'ListItem', position: index + 1, name: label, item: absoluteUrl(href),
          })),
        },
      ] }} />
      <main className="mx-auto max-w-5xl px-4 pb-14 pt-5 sm:px-6 sm:pt-8 lg:px-8">
        <Breadcrumbs items={crumbs} />
        <h1 className="mt-5 text-balance text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
          {guide.heading}
        </h1>
        <p className="mb-5 mt-3 max-w-3xl text-base leading-7 text-slate-700 sm:text-lg">{guide.answer}</p>
        <section id="watch" aria-label={guide.title} className="scroll-mt-24">
          {children}
        </section>
        <div className="mt-8 grid gap-7 border-t border-slate-200 pt-7 md:grid-cols-[1.6fr_1fr]">
          <section>
            <h2 className="text-2xl font-bold text-slate-950">{guide.section}</h2>
            {guide.details.map(text => <p key={text} className="mt-3 leading-7 text-slate-700">{text}</p>)}
            <nav aria-label="Related electricity guides" className="mt-4 flex flex-col items-start text-sm font-semibold text-primary-800">
              <Link className="inline-flex min-h-11 items-center underline underline-offset-4" href={related.path}>{guide.related}</Link>
              <Link className="inline-flex min-h-11 items-center underline underline-offset-4" href={buyerGuides.gprs.href}>CA168-CS23 GPRS and CIU setup guide</Link>
            </nav>
          </section>
          <aside className="self-start rounded-xl bg-primary-50 p-5 sm:p-6">
            <h2 className="text-xl font-bold text-slate-950">Need help with your keypad?</h2>
            <p className="my-4 text-sm leading-6 text-slate-700">
              Share the meter model, CIU model if fitted and exact display message. Leave out the full token. Your electricity provider handles payment and credit queries.
            </p>
            <QuoteLink topic={guide.support} category="electricity" buyer="support" context="electricity_guide_support" label="Get technical support" />
          </aside>
        </div>
        <section className="mt-8 border-t border-slate-200 pt-6">
          <h2 className="text-lg font-bold text-slate-950">Choosing meters for a project?</h2>
          <div className="mt-2 flex flex-wrap gap-x-6 text-sm font-semibold text-primary-800">
            {['ca168-sts', 'ca168-gprs'].map(key => {
              const { product } = getProductById(key)!;
              return <Link className="inline-flex min-h-11 items-center underline underline-offset-4" key={key} href={productPath(product.slug!)}>{product.model} specifications</Link>;
            })}
            <Link className="inline-flex min-h-11 items-center underline underline-offset-4" href={electricityPath}>Compare prepaid electricity meters</Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
