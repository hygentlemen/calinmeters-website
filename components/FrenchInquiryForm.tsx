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
import { inquiryContext, inquiryName, observeInquirySelection } from '@/lib/inquiryContext';
import { TURNSTILE_SCRIPT_URL, useTurnstileReady, type ChallengeReason } from '@/components/useTurnstileReady';

const BUYER_TYPES = [
  ['distributor', 'Distributeur'],
  ['integrator', 'Intégrateur'],
  ['engineering_company', "Entreprise d'ingénierie"],
  ['utility', 'Service public'],
  ['property_operator', 'Gestionnaire immobilier'],
  ['industrial', 'Client industriel'],
  ['other', 'Autre'],
] as const;

const PRODUCT_CATEGORIES = [
  ['electricity', 'Compteur électrique prépayé STS'],
  ['water', "Compteur d'eau prépayé STS"],
] as const;

const VENDING_STATUSES = [
  ['existing', 'Système existant'],
  ['needed', 'Système requis'],
  ['unknown', 'À confirmer'],
] as const;

const projectLabels = new Map([
  ['water_utility', 'Service d’eau'], ['community_water', 'Réseau communautaire'],
  ['property_water', 'Gestion immobilière'], ['water_integrator', 'Intégration de systèmes'],
  ['utility_tender', 'Appel d’offres'], ['mini_grid', 'Mini-réseau'],
  ['manufacturing_partner', 'Fabrication locale'], ['distribution', 'Distribution'],
  ['integrator', 'Intégration de systèmes'], ['property', 'Gestion immobilière'],
  ['service_partner', 'Partenariat de services'], ['local_supply', 'Approvisionnement local'],
  ['support', 'Assistance technique'],
]);

const PRODUCT_FAMILIES = {
  'ca168-lorawan': 'electricity',
  'ca168-gprs': 'electricity',
  'ca168-sts': 'electricity',
  'ca368-gprs': 'electricity',
  'ca368-sts': 'electricity',
  'water-multi-jet-plastic': 'water',
  'water-multi-jet-brass': 'water',
  'water-ultrasonic': 'water',
} as const;

type ProductCategory = '' | (typeof PRODUCT_CATEGORIES)[number][0];
type BuyerType = '' | (typeof BUYER_TYPES)[number][0];
type SubmitResult =
  | 'success'
  | 'validation_error'
  | 'challenge_error'
  | 'rate_limited'
  | 'server_error';

const verificationHelp = {
  loading: 'Chargement de la vérification de sécurité…',
  waiting: 'La vérification prend du temps ? Réessayez ou contactez-nous directement.',
  missing_token: 'Terminez la vérification ci-dessous pour envoyer votre demande.',
  expired: 'Vérification expirée. Recommencez la vérification. Vos informations sont conservées.',
  widget_error: 'La vérification a échoué. Réessayez ou contactez-nous directement.',
  script_error: 'La vérification ne se charge pas. Vous pouvez nous écrire par e-mail ou WhatsApp.',
  siteverify_failed: 'Veuillez renouveler la vérification avant de renvoyer votre demande.',
  siteverify_unavailable: 'La vérification est temporairement indisponible. Réessayez ou contactez-nous directement.',
};

function defaults() {
  const entry = inquiryContext('fr');
  const product = Object.prototype.hasOwnProperty.call(PRODUCT_FAMILIES, entry.product_id)
    ? entry.product_id as keyof typeof PRODUCT_FAMILIES : '';
  const category: ProductCategory = product ? PRODUCT_FAMILIES[product]
    : PRODUCT_CATEGORIES.find(([key]) => key === entry.product_category)?.[0] || '';
  const buyer: BuyerType = BUYER_TYPES.find(([key]) => key === entry.buyer_type)?.[0] || '';
  return { product, category, buyer };
}

function TextField({
  id,
  label,
  type = 'text',
  required = false,
  autoComplete,
  maxLength,
}: {
  id: string;
  label: string;
  type?: 'text' | 'email' | 'tel';
  required?: boolean;
  autoComplete?: string;
  maxLength: number;
}) {
  return (
    <label className="block text-sm font-semibold text-slate-800" htmlFor={id}>
      {label}{required && <span aria-hidden="true" className="text-red-600"> *</span>}
      <input
        id={id}
        name={id}
        type={type}
        required={required}
        autoComplete={autoComplete}
        maxLength={maxLength}
        className="mt-2 min-h-12 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base font-normal text-slate-950 shadow-sm outline-none transition focus:border-primary-600 focus:ring-2 focus:ring-primary-200"
      />
    </label>
  );
}

function TextAreaField({
  id,
  label,
  required = false,
  rows = 4,
  maxLength,
}: {
  id: string;
  label: string;
  required?: boolean;
  rows?: number;
  maxLength: number;
}) {
  return (
    <label className="block text-sm font-semibold text-slate-800" htmlFor={id}>
      {label}{' '}
      {required ? <span aria-hidden="true" className="text-red-600">*</span> : null}
      <textarea
        id={id}
        name={id}
        required={required}
        rows={rows}
        maxLength={maxLength}
        className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base font-normal text-slate-950 shadow-sm outline-none transition focus:border-primary-600 focus:ring-2 focus:ring-primary-200"
      />
    </label>
  );
}

function DirectContactFallback({ compact = false, context }: {
  compact?: boolean;
  context?: () => ReturnType<typeof inquiryContext>;
}) {
  function trackDirectContact(event: 'fr_email_click' | 'fr_whatsapp_click') {
    trackEvent(event, {
      ...(context ? context() : inquiryContext('fr')),
      source_context: 'form_fallback',
    });
  }

  const whatsappText = [
    'Bonjour CalinMeters,',
    '',
    'Pays :',
    'Entreprise :',
    'Produit recherché :',
    'Quantité estimée :',
    'Application :',
    'Communication requise :',
    'Délai du projet :',
  ].join('\n');

  return (
    <div className={compact ? 'mt-4 flex flex-wrap gap-3' : 'mt-6 flex flex-wrap gap-3'}>
      <a
        href={`mailto:${site.email}?subject=${encodeURIComponent('Demande de projet de comptage prépayé STS')}`}
        onClick={() => trackDirectContact('fr_email_click')}
        className="inline-flex min-h-11 items-center justify-center rounded-lg border border-primary-700 px-4 py-2.5 text-sm font-semibold text-primary-800 transition hover:bg-primary-50"
      >
        Envoyer un e-mail
      </a>
      <a
        href={`${site.whatsappUrl}?text=${encodeURIComponent(whatsappText)}`}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() => trackDirectContact('fr_whatsapp_click')}
        className="inline-flex min-h-11 items-center justify-center rounded-lg border border-green-700 px-4 py-2.5 text-sm font-semibold text-green-800 transition hover:bg-green-50"
      >
        Contacter par WhatsApp
      </a>
    </div>
  );
}

export default function FrenchInquiryForm() {
  const endpoint = process.env.NEXT_PUBLIC_INQUIRY_ENDPOINT;
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
  const formRef = useRef<HTMLFormElement>(null);
  const submittingRef = useRef(false);
  const [blocked, setBlocked] = useState(false);
  const startedRef = useRef(false);
  const invalidReportedRef = useRef(false);
  const challenge = useTurnstileReady({ siteKey, action: 'fr_inquiry', language: 'fr' });
  const [productId, setProductId] = useState('');
  const [requestTopic, setRequestTopic] = useState('');
  const [projectLabel, setProjectLabel] = useState('');
  const [support, setSupport] = useState(false);
  const [productCategory, setProductCategory] = useState<ProductCategory>('');
  const [buyerType, setBuyerType] = useState<BuyerType>('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [messageKind, setMessageKind] = useState<'success' | 'error'>();

  function resetSelection() {
    const { product, category, buyer } = defaults();
    setProductId(product);
    setRequestTopic(inquiryName());
    const role = inquiryContext('fr').buyer_type;
    setProjectLabel(projectLabels.get(role) || '');
    setSupport(role === 'support');
    setProductCategory(category);
    setBuyerType(buyer);
  }

  useEffect(() => observeInquirySelection(resetSelection), []);

  function analyticsContext() {
    const entry = inquiryContext('fr');
    return {
      ...entry,
      product_category: productCategory || 'not_selected',
      product_id: productId || 'not_selected',
      buyer_type: buyerType || entry.buyer_type,
    };
  }

  function trackStart() {
    if (startedRef.current) return;
    startedRef.current = true;
    challenge.setInteracting(true);
    setMessage('');
    setMessageKind(undefined);
    const context = analyticsContext();
    trackEvent('fr_quote_start', {
      ...context,
      source_path_group: context.source_page.startsWith('/fr/produits/') ? 'product' : 'home',
    });
  }

  function trackSubmit(result: SubmitResult, reason?: ChallengeReason) {
    trackEvent('fr_quote_submit', {
      ...analyticsContext(),
      result,
      ...(reason && { challenge_reason: reason }),
    });
  }

  function trackInvalid() {
    // Native validation stops onSubmit and emits one invalid event per field.
    // Count one rejected attempt per validation pass, without field values.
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

    setMessage('');
    setMessageKind(undefined);

    if (!challenge.token) {
      setBlocked(true);
      if (challenge.firstBlockedAttempt()) trackSubmit('challenge_error', challenge.reason);
      return;
    }

    const formData = new FormData(event.currentTarget);
    const honeypotFilled = Boolean(String(formData.get('website') ?? '').trim());
    const payload = Object.fromEntries(formData.entries());
    const sourcePath = analyticsContext().source_page;
    const sourcePage = new URL(sourcePath, site.url).toString();
    const productName = requestTopic;
    submittingRef.current = true;
    setSubmitting(true);

    try {
      const response = await fetch(endpoint!, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        signal: AbortSignal.timeout(15_000),
        body: JSON.stringify({
          ...payload,
          productName,
          productUrl: sourcePath.startsWith('/fr/produits/') ? sourcePage : '',
          sourcePage,
          language: 'fr',
          productId: productId || undefined,
          turnstileToken: challenge.token,
        }),
      });
      const result = await response.json().catch(() => null) as {
        ok?: boolean;
        code?: string;
      } | null;

      if (response.ok && result?.ok) {
        formRef.current?.reset();
        resetSelection();
        startedRef.current = false;
        challenge.setInteracting(false);
        setBlocked(false);
        setMessageKind('success');
        setMessage('Votre demande a été envoyée. Nous vous répondrons par e-mail.');
        // The Worker intentionally returns ok for honeypot drops without sending email.
        if (!honeypotFilled) trackSubmit('success');
        challenge.reset();
        return;
      }

      const failedVerification = result?.code === 'turnstile_failed' || result?.code === 'turnstile_unavailable';
      challenge.reset(failedVerification);
      setMessageKind('error');
      if (failedVerification) {
        const reason = result?.code === 'turnstile_failed' ? 'siteverify_failed' : 'siteverify_unavailable';
        setMessage(verificationHelp[reason]);
        trackSubmit('challenge_error', reason);
      } else if (response.status === 429 || result?.code === 'rate_limited') {
        setMessage('Trop de tentatives ont été reçues. Réessayez plus tard ou utilisez le contact direct.');
        trackSubmit('rate_limited');
      } else if (response.status === 400 || result?.code === 'invalid_payload') {
        setMessage('Certaines informations sont incomplètes ou non valides. Vérifiez les champs indiqués et réessayez.');
        trackSubmit('validation_error');
      } else {
        setMessage("La demande n'a pas pu être envoyée. Conservez vos informations et utilisez le contact direct ci-dessous.");
        trackSubmit('server_error');
      }
    } catch {
      challenge.reset();
      setMessageKind('error');
      setMessage("Le service est momentanément indisponible. Conservez vos informations et utilisez le contact direct ci-dessous.");
      trackSubmit('server_error');
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  }

  const needsHelp = !challenge.token && (blocked || challenge.retryPending || !['loading', 'missing_token'].includes(challenge.reason));
  const projectSummary = (requestTopic || projectLabel) ? (
    <p className="mt-3 break-words rounded-lg bg-primary-50 px-3 py-2 font-semibold text-primary-900">
      {[projectLabel || 'Votre projet', requestTopic].filter(Boolean).join(' · ')}
    </p>
  ) : null;

  if (!endpoint || !siteKey) {
    return (
      <div id="inquiry" tabIndex={-1} className="min-w-0 scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-8">
        <h3 className="text-2xl font-bold text-slate-950">Parlez-nous de votre projet</h3>
        {projectSummary}
        <p className="mt-3 leading-7 text-slate-600">
          Envoyez la catégorie de compteur, les paramètres techniques, la quantité estimée,
          le pays de destination et la période cible par e-mail ou WhatsApp.
        </p>
        <DirectContactFallback />
      </div>
    );
  }

  return (
    <>
      <Script
        src={TURNSTILE_SCRIPT_URL}
        strategy="afterInteractive"
        onReady={challenge.markReady}
        onError={challenge.markFailed}
      />
      <form
        id="inquiry"
        tabIndex={-1}
        ref={formRef}
        onSubmit={handleSubmit}
        onFocusCapture={(event) => {
          if (event.target.matches('input, textarea, select')) trackStart();
        }}
        onInvalidCapture={trackInvalid}
        className="min-w-0 scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-4 shadow-lg sm:p-8"
      >
        <h3 className="text-xl font-bold text-slate-950">{support ? 'Demander une assistance technique' : 'Demander un devis'}</h3>
        <noscript>
          <p className="mt-3 rounded-lg bg-primary-50 p-3 text-sm text-primary-900">
            <a href={site.whatsappUrl} className="font-semibold underline">Contactez-nous sur WhatsApp</a>
            {' '}ou activez JavaScript pour envoyer ce formulaire.
          </p>
        </noscript>
        {projectSummary}
        {support && (
          <p className="mt-3 text-sm text-slate-700">
            Indiquez le modèle du compteur, le message affiché et les vérifications déjà effectuées.
            Ne communiquez ni mot de passe ni code de recharge complet.
          </p>
        )}
        <p className="mt-2 text-sm text-slate-600">Les trois champs marqués d’un astérisque sont obligatoires.</p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <TextField id="contactName" label="Votre nom" autoComplete="name" maxLength={120} required />
          <TextField id="email" label="Votre adresse e-mail" type="email" autoComplete="email" maxLength={254} required />
          <div className="sm:col-span-2">
            <TextAreaField id="message" label="Votre demande" maxLength={4000} required />
          </div>
        </div>

        <details className="mt-4 rounded-lg border border-slate-200 bg-slate-50">
          <summary className="cursor-pointer rounded-lg px-4 py-3 text-sm font-semibold text-primary-800 focus-visible:outline-offset-4">
            Ajouter des détails sur le projet (facultatif)
          </summary>
          <div className="grid gap-4 border-t border-slate-200 p-4 sm:grid-cols-2">
            <TextField id="company" label="Entreprise" autoComplete="organization" maxLength={160} />
            <TextField id="jobRole" label="Fonction" autoComplete="organization-title" maxLength={120} />
            <TextField id="country" label="Pays ou région" autoComplete="country-name" maxLength={80} />
            <TextField id="whatsapp" label="Numéro WhatsApp" type="tel" autoComplete="tel" maxLength={40} />
            <label className="block text-sm font-semibold text-slate-800" htmlFor="buyerType">
              Type d&apos;acheteur
              <select
                id="buyerType"
                name="buyerType"
                value={buyerType}
                onChange={(event) => setBuyerType(event.target.value as BuyerType)}
                className="mt-2 min-h-12 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base font-normal text-slate-950 shadow-sm outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-200"
              >
                <option value="">Sélectionner</option>
                {BUYER_TYPES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>

            <label className="block text-sm font-semibold text-slate-800" htmlFor="productCategory">
              Produit recherché
              <select
                id="productCategory"
                name="productCategory"
                value={productCategory}
                onChange={(event) => {
                  const nextCategory = event.target.value as ProductCategory;
                  setProductCategory(nextCategory);
                  const initial = defaults();
                  setProductId(nextCategory === initial.category ? initial.product : '');
                  setRequestTopic(!initial.category || nextCategory === initial.category ? inquiryName() : '');
                  setProjectLabel(!initial.category || nextCategory === initial.category
                    ? projectLabels.get(inquiryContext('fr').buyer_type) || '' : '');
                }}
                className="mt-2 min-h-12 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base font-normal text-slate-950 shadow-sm outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-200"
              >
                <option value="">Sélectionner</option>
                {PRODUCT_CATEGORIES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>

            <div className="sm:col-span-2">
              <TextAreaField id="application" label="Utilisation prévue" rows={3} maxLength={1000} />
            </div>
            <TextField id="estimatedQuantity" label="Quantité estimée" maxLength={80} />
            <TextField id="targetPeriod" label="Date souhaitée pour le pilote ou la commande" maxLength={120} />
            <div className="sm:col-span-2">
              <TextAreaField
                id="technicalRequirements"
                label="Caractéristiques techniques (phase, courant, diamètre, communication)"
                maxLength={2000}
              />
            </div>
            <label className="block text-sm font-semibold text-slate-800 sm:col-span-2" htmlFor="vendingStatus">
              Système de vente de crédit STS
              <select
                id="vendingStatus"
                name="vendingStatus"
                defaultValue=""
                className="mt-2 min-h-12 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base font-normal text-slate-950 shadow-sm outline-none focus:border-primary-600 focus:ring-2 focus:ring-primary-200"
              >
                <option value="">Sélectionner</option>
                {VENDING_STATUSES.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
            <div className="sm:col-span-2">
              <TextAreaField id="notes" label="Autres précisions" rows={3} maxLength={4000} />
            </div>
          </div>
        </details>

        <div
          aria-hidden="true"
          className="absolute -left-[10000px] h-px w-px overflow-hidden"
        >
          <label htmlFor="website">Site web</label>
          <input
            id="website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            maxLength={200}
          />
        </div>

        {messageKind !== 'success' && (
          <p aria-live="polite" className="mt-6 text-sm text-slate-700">
            {challenge.token ? 'Vérification terminée.' : verificationHelp[challenge.reason]}
          </p>
        )}
        <div className="mt-2 min-h-[70px]" ref={challenge.container} />
        {needsHelp && challenge.canRetry && (
          <button type="button" className="min-h-11 font-semibold text-primary-800 underline" onClick={() => challenge.reset(true)}>
            Refaire la vérification
          </button>
        )}

        {message ? (
          <p
            role={messageKind === 'error' ? 'alert' : 'status'}
            className={`mt-5 rounded-lg border p-4 text-sm leading-6 ${
              messageKind === 'success'
                ? 'border-green-200 bg-green-50 text-green-900'
                : 'border-red-200 bg-red-50 text-red-900'
            }`}
          >
            {message}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={submitting || !challenge.token}
          className="mt-6 inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-primary-700 px-4 py-3 font-semibold text-white transition hover:bg-primary-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? 'Envoi en cours…' : support ? 'Envoyer la demande d’assistance' : 'Envoyer la demande de devis'}
        </button>
        <p className="mt-3 text-xs leading-5 text-slate-500">
          Les informations sont utilisées uniquement pour répondre à votre demande.
        </p>
        <DirectContactFallback compact context={analyticsContext} />
      </form>
    </>
  );
}
