import { QuoteLink } from '@/components/catalog/QuoteLink';

export function BuyerInquiryLink({ buyer, label, topic, category, locale = 'en' }: {
  buyer: string; label: string; topic: string; category: string; locale?: 'en' | 'fr';
}) {
  return <QuoteLink context="buyer_path" {...{ buyer, label, topic, category, locale }} />;
}
