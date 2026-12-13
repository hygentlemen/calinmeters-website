'use client';

import { usePageContact } from '@/components/catalog/PageInquiry';
import type { ComponentProps } from 'react';
import { trackEvent } from '@/components/GoogleAnalytics';

type Props = ComponentProps<'a'> & {
  locale: 'en' | 'fr';
  method: 'email' | 'whatsapp';
  sourceContext: string;
};

export function TrackedContactLink({ locale, method, sourceContext, ...props }: Props) {
  const page = usePageContact(locale);
  return <a {...props} href={page[method] ?? props.href} onClick={() => trackEvent(`${locale === 'fr' ? 'fr_' : ''}${method}_click`, {
    ...page.fields,
    interface_language: locale,
    source_context: sourceContext,
    source_page: window.location.pathname,
  })} />;
}
