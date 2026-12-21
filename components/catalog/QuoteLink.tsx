'use client';

import { useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';
import { trackEvent } from '@/components/GoogleAnalytics';
import { inquiryFragment, showInquiry } from '@/lib/inquiryContext';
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

// Render a native anchor until hydration. There is no changing external state
// to subscribe to, only React's server-to-client snapshot transition.
const subscribe = () => () => {};
const clientReady = () => true;
const serverReady = () => false;

/** Prefill is UI state on the same canonical homepage. Keep it out of the request URL. */
export function QuoteLink({ locale = 'en', topic, category = 'project', buyer, productId, context, label, className }: QuoteProps) {
  const source = usePathname();
  const enhanced = useSyncExternalStore(subscribe, clientReady, serverReady);
  const home = locale === 'fr' ? '/fr/' : '/';
  const query = new URLSearchParams({ productName: topic, source, category });
  if (productId) query.set('product', productId);
  if (buyer) query.set('buyer', buyer);
  return (
    <a href={enhanced ? `${home}${inquiryFragment}${query}` : `${home}#inquiry`}
      data-inquiry={enhanced ? undefined : query.toString()}
      className={className ?? 'inline-flex min-h-12 items-center justify-center rounded-lg bg-primary-700 px-5 py-3 text-center font-semibold text-white transition hover:bg-primary-800 focus-visible:outline-offset-4'}
      onClick={(event) => {
        trackEvent('inquiry_cta_click', {
          interface_language: locale, source_context: context, source_page: source,
          product_id: productId ?? 'not_selected', product_category: category,
          ...(buyer ? { buyer_type: buyer } : {}),
        });
        // Repeated selection does not emit hashchange. Preserve a draft and
        // normal open-in-new-tab behaviour, including keyboard modifiers.
        if (!enhanced || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const destination = event.currentTarget;
        if (destination.pathname === window.location.pathname) {
          event.preventDefault();
          if (destination.hash === window.location.hash) showInquiry();
          else window.location.hash = destination.hash;
        }
      }}>
      {label}
    </a>
  );
}
