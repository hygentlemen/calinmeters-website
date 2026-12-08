import type { Metadata } from 'next';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { JsonLd } from '@/components/JsonLd';
import { WaterTroubleshootingGuide } from '@/components/guides/WaterTroubleshootingGuide';
import { absoluteUrl, site } from '@/lib/site';

const path = '/guides/water-meter-and-ciu-troubleshooting/';
const title = 'Prepaid Water Meter and CIU Troubleshooting';
const description = 'Troubleshoot a blank water-meter CIU, rejected recharge token, delayed reading or valve-status mismatch. Follow the first checks and download a support checklist.';
const image = '/images/banners/banner-product.jpg';

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: path, languages: {} },
  robots: { index: true, follow: true },
  openGraph: {
    title,
    description,
    url: absoluteUrl(path),
    siteName: site.name,
    type: 'website',
    images: [{ url: absoluteUrl(image), alt: 'CalinMeters prepaid metering products' }],
  },
  twitter: { card: 'summary_large_image', title, description, images: [absoluteUrl(image)] },
};

export default function WaterTroubleshootingPage() {
  const url = absoluteUrl(path);
  return (
    <>
      <Navbar />
      <JsonLd data={{
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'WebPage',
            '@id': `${url}#webpage`,
            url,
            name: title,
            description,
            inLanguage: 'en',
            isPartOf: { '@id': `${site.url}/#website` },
          },
          {
            '@type': 'BreadcrumbList',
            itemListElement: [
              { '@type': 'ListItem', position: 1, name: 'Home', item: site.url },
              { '@type': 'ListItem', position: 2, name: 'Prepaid water meters', item: absoluteUrl('/products/sts-prepaid-water-meter/') },
              { '@type': 'ListItem', position: 3, name: 'Water meter and CIU first checks', item: url },
            ],
          },
        ],
      }} />
      <WaterTroubleshootingGuide />
      <Footer />
    </>
  );
}
