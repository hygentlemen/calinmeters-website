'use client';

import { usePathname } from 'next/navigation';
import { createContext, useContext, type ReactNode } from 'react';
import { trackEvent } from '@/components/GoogleAnalytics';
import { QuoteLink } from '@/components/catalog/QuoteLink';
import type { Locale } from '@/lib/i18n';
import { site } from '@/lib/site';

interface PageSelection {
  topic: string;
  productId?: string;
  category: string;
  buyer?: string;
}

const PageSelectionContext = createContext<PageSelection | null>(null);

export function PageInquiry({ selection, children }: { selection: PageSelection; children: ReactNode }) {
  return <PageSelectionContext.Provider value={selection}>{children}</PageSelectionContext.Provider>;
}

export function PageQuoteLink({ locale, context, className, onChoose }: {
  locale: Locale;
  context: string;
  className: string;
  onChoose?: () => void;
}) {
  const selection = useContext(PageSelectionContext);
  const currentPath = usePathname();
  const label = locale === 'fr' ? 'Demander un devis' : 'Request a Quote';
  if (selection) return <QuoteLink topic={selection.topic} category={selection.category} productId={selection.productId} buyer={selection.buyer} label={label} locale={locale} context={context} className={className} />;
  if (currentPath.startsWith('/guides/')) {
    return <a href="/#contact" className={className} onClick={onChoose}>Contact</a>;
  }
  // Keep the current draft and its original selection on the homepage.
  return <a href="#inquiry" className={className} onClick={() => {
    onChoose?.();
    trackEvent('inquiry_cta_click', { interface_language: locale, source_context: context, source_page: window.location.pathname });
  }}>{label}</a>;
}

export function usePageContact(locale: Locale) {
  const selection = useContext(PageSelectionContext);
  const fr = locale === 'fr';
  const message = selection && (fr ? 'Bonjour, je souhaite un devis pour ' : 'Hello, I would like a quote for ') + selection.topic + '.';
  return {
    email: message ? 'mailto:' + site.email + '?subject=' + encodeURIComponent(message) : undefined,
    whatsapp: message ? site.whatsappUrl + '?text=' + encodeURIComponent(message) : undefined,
    fields: selection ? {
      product_id: selection.productId ?? 'not_selected',
      product_category: selection.category,
      ...(selection.buyer && { buyer_type: selection.buyer }),
    } : {},
  };
}
