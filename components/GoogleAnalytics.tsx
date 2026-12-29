'use client';

import Script from 'next/script';

const GA_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function trackEvent(eventName: string, params: Record<string, unknown> = {}) {
  if (typeof window === 'undefined' || !window.gtag) return;
  window.gtag('event', eventName, params);
}

export default function GoogleAnalytics() {
  if (!GA_ID) return null;

  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          window.gtag = gtag;
          gtag('js', new Date());
          // Do not attach editable inquiry prefill to page views or referrers.
          (function () {
            var options = {};
            function cleanInquiryUrl(address, key) {
              if (!address) return;
              var url = new URL(address);
              if (url.origin !== location.origin) return;
              var fields = ['productName', 'product', 'source', 'buyer', 'category'];
              var prefill = url.hash.indexOf('#inquiry?') === 0;
              if (!prefill && !fields.some(function (name) { return url.searchParams.has(name); })) return;
              if (prefill) url.hash = 'inquiry';
              fields.forEach(function (name) { url.searchParams.delete(name); });
              options[key] = url.href;
            }
            cleanInquiryUrl(location.href, 'page_location');
            cleanInquiryUrl(document.referrer, 'page_referrer');
            gtag('config', '${GA_ID}', options);
          })();
        `}
      </Script>
    </>
  );
}
