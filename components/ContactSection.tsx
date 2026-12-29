'use client';

import Script from 'next/script';
import {
  type FormEvent,
  useEffect,
  useRef,
  useState,
} from 'react';
import { trackEvent } from '@/components/GoogleAnalytics';
import { site } from '@/lib/site';
import { inquiryContext, inquiryName, observeInquirySelection, workerProductId } from '@/lib/inquiryContext';
import { TURNSTILE_SCRIPT_URL, useTurnstileReady, type ChallengeReason } from '@/components/useTurnstileReady';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const buyerOptions = [
  ['utility', 'Utility or operator'],
  ['distributor', 'Distributor'],
  ['integrator', 'System integrator'],
  ['engineering_company', 'Engineering company or EPC'],
  ['property_operator', 'Property manager'],
  ['industrial', 'Industrial user'],
  ['other', 'Other'],
] as const;

function inquiryBuyer() {
  const role = inquiryContext('en').buyer_type;
  return buyerOptions.find(([value]) => value === role)?.[0] || '';
}

const verificationHelp = {
  loading: 'Loading security verification…',
  waiting: 'Still waiting for verification? Retry the check or contact us directly.',
  missing_token: 'Complete the security check below to send your request.',
  expired: 'Verification expired. Please verify again. Your details are still here.',
  widget_error: 'Security verification failed. Retry here or contact us directly.',
  script_error: 'Security verification could not load. You can still email us or use WhatsApp.',
  siteverify_failed: 'Please verify again before sending.',
  siteverify_unavailable: 'Verification is temporarily unavailable. Retry or contact us directly.',
};

function Field({
  id,
  label,
  type = 'text',
  required = false,
  maxLength,
  autoComplete,
  value,
  onChange,
}: {
  id: string;
  label: string;
  type?: 'text' | 'email' | 'tel';
  required?: boolean;
  maxLength: number;
  autoComplete?: string;
  value?: string;
  onChange?: (value: string) => void;
}) {
  return (
    <label className="block text-sm font-semibold text-white" htmlFor={id}>
      {label}{required ? <span aria-hidden="true"> *</span> : null}
      <input
        id={id}
        name={id}
        type={type}
        required={required}
        maxLength={maxLength}
        autoComplete={autoComplete}
        value={value}
        onChange={onChange ? (event) => onChange(event.target.value) : undefined}
        className="mt-2 min-h-12 w-full rounded-lg border border-white/30 bg-white/20 px-4 py-3 text-base font-normal text-white placeholder-white/60 outline-none transition focus:border-white focus:ring-2 focus:ring-white/30"
      />
    </label>
  );
}

export default function ContactSection() {
  const endpoint = process.env.NEXT_PUBLIC_INQUIRY_ENDPOINT;
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  const formRef = useRef<HTMLFormElement>(null);
  const submittingRef = useRef(false);
  const startedRef = useRef(false);
  const invalidReportedRef = useRef(false);
  const challenge = useTurnstileReady({ siteKey, action: 'en_inquiry', language: 'en' });
  const [productName, setProductName] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState('');
  const [statusKind, setStatusKind] = useState<'success' | 'error'>();

  const [blocked, setBlocked] = useState(false);
  const [editedProduct, setEditedProduct] = useState(false);
  const [buyer, setBuyer] = useState('');
  const [support, setSupport] = useState(false);

  useEffect(() => observeInquirySelection(() => {
    setProductName(inquiryName());
    setEditedProduct(false);
    setBuyer(inquiryBuyer());
    setSupport(inquiryContext('en').buyer_type === 'support');
  }), []);

  function analyticsContext() {
    const context = inquiryContext('en');
    if (buyer) context.buyer_type = buyer;
    if (editedProduct) {
      context.product_id = 'not_selected';
      context.product_category = 'not_selected';
    }
    return context;
  }

  function trackSubmit(result: string, reason?: ChallengeReason) {
    trackEvent('contact_form_submit', {
      ...analyticsContext(), result,
      ...(reason && { challenge_reason: reason }),
    });
  }

  function trackStart() {
    if (startedRef.current) return;
    startedRef.current = true;
    challenge.setInteracting(true);
    setStatus('');
    setStatusKind(undefined);
    trackEvent('contact_form_start', analyticsContext());
  }

  function trackInvalid() {
    if (invalidReportedRef.current) return;
    invalidReportedRef.current = true;
    setTimeout(() => { invalidReportedRef.current = false; }, 0);
    trackStart();
    trackSubmit('validation_error');
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submittingRef.current) return;
    trackStart();

    setStatus('');
    setStatusKind(undefined);
    const formData = new FormData(event.currentTarget);
    const honeypotFilled = Boolean(String(formData.get('website') ?? '').trim());
    const contactName = String(formData.get('contactName') ?? '').trim();
    const email = String(formData.get('email') ?? '').trim();
    const message = String(formData.get('message') ?? '').trim();

    if (!contactName || !email || !message) {
      setStatusKind('error');
      setStatus('Please complete your name, email, and message before sending.');
      trackInvalid();
      return;
    }
    if (!EMAIL_PATTERN.test(email)) {
      setStatusKind('error');
      setStatus('Please enter a valid email address.');
      trackInvalid();
      return;
    }
    if (!challenge.token) {
      setBlocked(true);
      if (challenge.firstBlockedAttempt()) trackSubmit('challenge_error', challenge.reason);
      return;
    }

    const payload = Object.fromEntries(formData.entries());
    const context = analyticsContext();
    const productId = workerProductId(context.product_id);
    const sourcePath = context.source_page;
    const sourcePage = new URL(sourcePath, site.url).toString();
    submittingRef.current = true;
    setSubmitting(true);

    try {
      const response = await fetch(endpoint!, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        signal: AbortSignal.timeout(15_000),
        body: JSON.stringify({
          ...payload,
          contactName,
          email,
          message,
          productId,
          productName,
          buyerType: buyer,
          productCategory: ['electricity', 'water'].includes(context.product_category) ? context.product_category : '',
          productUrl: sourcePath.startsWith('/products/') ? sourcePage : '',
          sourcePage,
          language: 'en',
          turnstileToken: challenge.token,
        }),
      });
      const result = await response.json().catch(() => null) as {
        ok?: boolean;
        code?: string;
      } | null;

      if (response.ok && result?.ok) {
        formRef.current?.reset();
        setStatusKind('success');
        setStatus('Thank you for your inquiry. Our team will contact you shortly.');
        if (!honeypotFilled) trackSubmit('success');
        startedRef.current = false;
        challenge.setInteracting(false);
        setProductName(inquiryName());
        setEditedProduct(false);
        setBuyer(inquiryBuyer());
        setBlocked(false);
        challenge.reset();
        return;
      }

      const failedVerification = result?.code === 'turnstile_failed' || result?.code === 'turnstile_unavailable';
      challenge.reset(failedVerification);
      setStatusKind('error');
      if (failedVerification) {
        const reason = result?.code === 'turnstile_failed' ? 'siteverify_failed' : 'siteverify_unavailable';
        setStatus(verificationHelp[reason]);
        trackSubmit('challenge_error', reason);
      } else if (response.status === 429 || result?.code === 'rate_limited') {
        setStatus(`Too many attempts. Please try again later or email us at ${site.email}.`);
        trackSubmit('rate_limited');
      } else if (response.status === 400 || result?.code === 'invalid_payload') {
        setStatus('Please check the required fields and email address, then try again.');
        trackSubmit('validation_error');
      } else {
        setStatus(`Something went wrong. Please try again or email us at ${site.email}.`);
        trackSubmit('server_error');
      }
    } catch {
      challenge.reset();
      setStatusKind('error');
      setStatus(`Something went wrong. Please try again or email us at ${site.email}.`);
      trackSubmit('server_error');
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  const needsHelp = !challenge.token && (blocked || challenge.retryPending || !['loading', 'missing_token'].includes(challenge.reason));
  const formAvailable = Boolean(endpoint && siteKey);

  return (
    <section id="contact" className="scroll-mt-24 bg-gradient-to-r from-primary-700 to-primary-900 py-20 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <h2 className="mb-4 text-3xl font-bold md:text-4xl">Request a Project Quote</h2>
          <p className="text-xl text-primary-100">Share your application, destination and estimated quantity.</p>
        </div>
        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="order-last lg:order-first">
            <h3 className="mb-6 text-2xl font-bold">Contact Information</h3>
            <div className="space-y-4">
              <div className="flex items-start gap-4">
                <svg aria-hidden="true" className="mt-1 h-6 w-6 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <div>
                  <h4 className="font-semibold">Address</h4>
                  <p className="text-primary-100">{site.address}</p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <svg aria-hidden="true" className="mt-1 h-6 w-6 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                <div>
                  <h4 className="font-semibold">Phone</h4>
                  <a href={`tel:${site.phone}`} className="text-primary-100 underline-offset-4 hover:underline">{site.phone}</a>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <svg aria-hidden="true" className="mt-1 h-6 w-6 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
                <div>
                  <h4 className="font-semibold">WhatsApp / WeChat</h4>
                  <a href={site.whatsappUrl} target="_blank" rel="noopener noreferrer" onClick={() => trackEvent('whatsapp_click', { ...analyticsContext(), source_context: 'contact_section' })} className="text-primary-100 underline-offset-4 hover:underline">
                    {site.phone}
                  </a>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <svg aria-hidden="true" className="mt-1 h-6 w-6 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                <div>
                  <h4 className="font-semibold">Email</h4>
                  <a href={`mailto:${site.email}`} onClick={() => trackEvent('email_click', { ...analyticsContext(), source_context: 'contact_section' })} className="text-primary-100 underline-offset-4 hover:underline">
                    {site.email}
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div id="inquiry" tabIndex={-1} className="min-w-0 scroll-mt-24 rounded-xl bg-white/10 p-4 backdrop-blur sm:p-8">
            <h3 className="mb-2 text-2xl font-bold">{support ? 'Get technical support' : 'Tell us about your project'}</h3>
            <p className="mb-6 text-sm leading-6 text-primary-100">
              {support
                ? 'Include the meter model, the display message and what you have already tried. Leave out passwords and full recharge tokens.'
                : 'Ask for samples, a pilot configuration or a volume quote. Only your name, email and message are required.'}
            </p>
            {formAvailable ? (
              <>
                <noscript>
                  <p className="mb-4 rounded-lg bg-white p-3 text-sm text-primary-900">
                    <a href={site.whatsappUrl} className="font-semibold underline">Contact us on WhatsApp</a>
                    {' '}or enable JavaScript to send this form.
                  </p>
                </noscript>
                <Script src={TURNSTILE_SCRIPT_URL} strategy="afterInteractive" onReady={challenge.markReady} onError={challenge.markFailed} />
                <form onFocusCapture={(event) => {
                  if (event.target.matches('input, textarea, select')) trackStart();
                }} onInvalidCapture={trackInvalid} ref={formRef} className="space-y-5" onSubmit={handleSubmit}>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field id="contactName" label="Your Name" required maxLength={120} autoComplete="name" />
                    <Field id="email" label="Your Email" type="email" required maxLength={254} autoComplete="email" />
                    <div className="sm:col-span-2">
                      <Field id="productName" label="Product or project" maxLength={200} value={productName} onChange={(value) => {
                        setEditedProduct(value !== inquiryName());
                        setProductName(value);
                      }} />
                    </div>
                  </div>
                  <label className="block text-sm font-semibold text-white" htmlFor="message">
                    Your message <span aria-hidden="true">*</span>
                    <textarea id="message" name="message" required rows={4} maxLength={4000}
                      placeholder={support ? 'What happened, and what did the meter or CIU display?' : 'What are you planning? Include any meter requirements and your target date.'}
                      className="mt-2 w-full rounded-lg border border-white/30 bg-white/20 px-4 py-3 text-base font-normal text-white placeholder-white/70 outline-none focus:ring-2 focus:ring-white/70" />
                  </label>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field id="country" label="Destination country" maxLength={80} autoComplete="country-name" />
                    <Field id="quantity" label="Estimated quantity" maxLength={80} />
                  </div>
                  <details className="rounded-lg border border-white/30 px-4">
                    <summary className="cursor-pointer py-3 text-sm font-semibold">Company, WhatsApp and order details (optional)</summary>
                    <div className="grid gap-4 pb-4 sm:grid-cols-2">
                      <Field id="company" label="Company" maxLength={160} autoComplete="organization" />
                      <Field id="phone" label="Phone / WhatsApp" type="tel" maxLength={40} autoComplete="tel" />
                      <Field id="targetPeriod" label="Target delivery or pilot date" maxLength={120} />
                      <Field id="application" label="Current billing or payment system" maxLength={1000} />
                      <div className="sm:col-span-2">
                        <Field id="technicalRequirements" label="Options needed (CIU, gateway, software or sample quantity)" maxLength={2000} />
                      </div>
                      <label htmlFor="buyerType" className="min-w-0 text-sm font-semibold">
                        Organization type
                        <select id="buyerType" value={buyer}
                          onChange={({ target }) => setBuyer(buyerOptions.find(([key]) => key === target.value)?.[0] || '')}
                          className="mt-2 min-h-12 w-full rounded-lg bg-white px-3 text-base font-normal text-slate-900">
                          <option value="">Select a role</option>
                          {buyerOptions.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                        </select>
                      </label>
                      <label htmlFor="notes" className="min-w-0 text-sm font-semibold">
                        Order type
                        <select name="notes" id="notes" defaultValue="" className="mt-2 min-h-12 w-full rounded-lg bg-white px-3 text-base font-normal text-slate-900">
                          <option value="">Still deciding</option>
                          <option>Sample request</option>
                          <option>Pilot installation</option>
                          <option>Volume order</option>
                          <option>Tender or project quotation</option>
                        </select>
                      </label>
                    </div>
                  </details>
                  <div aria-hidden="true" className="absolute -left-[10000px] h-px w-px overflow-hidden">
                    <label htmlFor="contact-website">Website</label>
                    <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" maxLength={200} />
                  </div>
                  <div>
                    {statusKind !== 'success' && (
                      <p aria-live="polite" className="mb-2 text-sm text-primary-50">
                        {challenge.token ? 'Security check complete.' : verificationHelp[challenge.reason]}
                      </p>
                    )}
                    <div className="min-h-[70px]" ref={challenge.container} />
                    {needsHelp && challenge.canRetry && (
                      <button type="button" className="min-h-11 font-semibold underline" onClick={() => challenge.reset(true)}>
                        Retry verification
                      </button>
                    )}
                  </div>
                  {status ? (
                    <p role={statusKind === 'error' ? 'alert' : 'status'} aria-live="polite" className={`rounded-lg border px-4 py-3 text-sm ${statusKind === 'success' ? 'border-green-200/50 bg-green-950/30 text-green-50' : 'border-red-200/50 bg-red-950/30 text-red-50'}`}>
                      {status}
                    </p>
                  ) : null}
                  {(needsHelp || statusKind === 'error') && (
                    <div className="flex flex-wrap gap-x-5 text-sm font-semibold">
                      <a href={`mailto:${site.email}`} className="inline-flex min-h-11 items-center underline"
                        onClick={() => trackEvent('email_click', { ...analyticsContext(), source_context: 'form_fallback' })}>Email us</a>
                      <a href={site.whatsappUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center underline"
                        onClick={() => trackEvent('whatsapp_click', { ...analyticsContext(), source_context: 'form_fallback' })}>Use WhatsApp</a>
                    </div>
                  )}
                  <button type="submit" disabled={submitting || !challenge.token} className="w-full rounded-lg bg-white py-3 font-semibold text-primary-700 transition hover:bg-primary-50 disabled:cursor-not-allowed disabled:opacity-60">
                    {submitting ? 'Sending...' : support ? 'Send support request' : 'Send Inquiry'}
                  </button>
                </form>
              </>
            ) : (
              <div className="rounded-lg border border-white/30 bg-white/10 p-5 text-sm leading-7 text-primary-50">
                {productName && <p className="mb-2 break-words font-semibold">{productName}</p>}
                Send your project requirements to{' '}
                <a href={`mailto:${site.email}`} className="font-semibold underline"
                  onClick={() => trackEvent('email_click', { ...analyticsContext(), source_context: 'form_fallback' })}>{site.email}</a>{' '}
                or <a href={site.whatsappUrl} target="_blank" rel="noopener noreferrer" className="font-semibold underline"
                  onClick={() => trackEvent('whatsapp_click', { ...analyticsContext(), source_context: 'form_fallback' })}>contact us on WhatsApp</a>.
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
