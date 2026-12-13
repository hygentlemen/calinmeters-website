import type { Metadata } from 'next';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { JsonLd } from '@/components/JsonLd';
import { Breadcrumbs } from '@/components/catalog/Breadcrumbs';
import { InquiryCta } from '@/components/catalog/InquiryCta';
import { CalinVideo } from '@/components/guides/CalinVideo';
import videos from '@/data/calin-videos.json';
import { absoluteUrl } from '@/lib/site';

const { title, description, path } = videos.brand;
const url = absoluteUrl(path);
const image = absoluteUrl('/media/calin/brand.jpg');
export const metadata: Metadata = {
  title, description, alternates: { canonical: path },
  openGraph: { title, description, url, images: [image], type: 'video.other' },
  twitter: { title, description, images: [image], card: 'summary_large_image' },
};

const topics = [
  ['Keypad access', 'With a valid token, a resident can load credit locally while the meter is offline. A meter high on a pole needs a compatible indoor keypad or another accessible way to enter the token.', '/guides/split-vs-integrated-prepaid-electricity-meter/', 'Compare keypad options'],
  ['Payments and readings', 'Buying a new token depends on the payment and vending services. Remote readings need a data link. The animated neighbourhood illustrates the path from meter to platform.', '/solutions/sts-vending-system-api/', 'Review vending integration'],
  ['Factory checks', 'The film shows circuit board checks, meter calibration and testing. When planning local assembly, agree which tests will run at each facility and who will keep the records.', '/solutions/oem-skd-ckd-meter-manufacturing/#factory-quality-flow', 'Explore factory quality checks'],
];

export default function FilmPage() {
  return <>
    <Navbar />
    <JsonLd data={{ '@context': 'https://schema.org', '@graph': [
      { '@type': 'WebPage', '@id': url + '#webpage', url, name: title, description, image, inLanguage: 'en', mainEntity: { '@id': url + '#video' } },
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: absoluteUrl('/') },
        { '@type': 'ListItem', position: 2, name: title, item: url },
      ] },
    ] }} />
    <main className="mx-auto max-w-5xl px-4 pb-16 pt-5 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: '20 Digits' }]} />
      <h1 className="mt-6 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">20 Digits — How CALIN prepaid metering works</h1>
      <p className="mb-5 mt-3 max-w-3xl leading-7 text-slate-700">{description}</p>
      <CalinVideo id="brand" watchPage />
      <div className="my-10 grid gap-7 md:grid-cols-3">
        {topics.map(([heading, text, href, label]) => <section key={href} className="flex flex-col">
          <h2 className="text-xl font-bold text-slate-950">{heading}</h2>
          <p className="mb-3 mt-2 flex-1 leading-7 text-slate-700">{text}</p>
          <Link className="inline-flex min-h-11 items-center font-semibold text-primary-800 underline underline-offset-4" href={href}>{label} →</Link>
        </section>)}
      </div>
      <InquiryCta topic="Prepaid meter configuration for a utility or mini-grid" description="Tell us the country, number of connections, meter types and payment channels you plan to use. We can help match the meters, keypads and reading network to your site." />
    </main>
    <Footer />
  </>;
}
