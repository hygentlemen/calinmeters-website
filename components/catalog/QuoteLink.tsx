'use client';

import { usePathname } from 'next/navigation';
import { trackEvent } from '@/components/GoogleAnalytics';
import type { Locale } from '@/lib/i18n';

interface QuoteProps {
  locale?: Locale;
  topic: string;
  category?: string;
  buyer?: string;
  productId?: string;
  context: string;
  label: string;
  className?: string;
}

/** A full navigation also refreshes the form context when a visitor changes project on the homepage. */
export function QuoteLink({ locale = 'en', topic, category = 'project', buyer, productId, context, label, className }: QuoteProps) {
  const source = usePathname();
  const query = new URLSearchParams({ productName: topic, source, category });
  if (productId) query.set('product', productId);
  if (buyer) query.set('buyer', buyer);
  return (
    <a href={`${locale === 'fr' ? '/fr/' : '/'}?${query}#inquiry`}
      className={className ?? 'inline-flex min-h-12 items-center justify-center rounded-lg bg-primary-700 px-5 py-3 text-center font-semibold text-white transition hover:bg-primary-800 focus-visible:outline-offset-4'}
      onClick={() => trackEvent('inquiry_cta_click', {
        interface_language: locale, source_context: context, source_page: source,
        product_id: productId ?? 'not_selected', product_category: category,
        ...(buyer ? { buyer_type: buyer } : {}),
      })}>
      {label}
    </a>
  );
}
