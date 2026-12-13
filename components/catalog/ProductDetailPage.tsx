import { TrackedContactLink } from '@/components/TrackedContactLink';
import videos from '@/data/calin-videos.json';
import { categoryName, buyerFit, modelLabel, ProjectLinks } from '@/components/catalog/ModelChoice';
import { QuoteLink } from '@/components/catalog/QuoteLink';
import Image from '@/components/StaticImage';
import Link from 'next/link';
import type { CatalogProduct } from '@/lib/catalog';
import { productPath, site } from '@/lib/site';
import { Breadcrumbs } from '@/components/catalog/Breadcrumbs';
import { InquiryCta } from '@/components/catalog/InquiryCta';
import { ProductPdfLink } from '@/components/catalog/ProductPdfLink';
import { MeterStructureGuide } from '@/components/guides/MeterStructureGuide';
import { PracticalGuideLinks } from '@/components/guides/PracticalGuideLinks';

interface ProductDetailPageProps {
  entry: CatalogProduct;
  relatedProducts: CatalogProduct[];
  locale?: 'en' | 'fr';
  categoryHref?: string;
  productHref?: (slug: string) => string;
}

export function ProductDetailPage({
  entry,
  relatedProducts,
  locale = 'en',
  categoryHref,
  productHref = productPath,
}: ProductDetailPageProps) {
  const { product, category, subCategoryName } = entry;
  const isFrench = locale === 'fr';

  if (!product.slug || !category.slug) return null;
  const family = product.model?.split('-')[0];
  const quoteName = modelLabel(product, locale);
  const kind = categoryName(category.slug);
  const resolvedCategoryHref = categoryHref ?? productPath(category.slug);

  return (
    <main className="bg-white">
      <section className="border-b border-slate-200 bg-gradient-to-br from-slate-50 via-white to-primary-50">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8 lg:py-14">
          <Breadcrumbs
            locale={locale}
            items={[
              { label: isFrench ? 'Accueil' : 'Home', href: isFrench ? '/fr/' : '/' },
              { label: category.name, href: resolvedCategoryHref },
              { label: product.model ?? product.name },
            ]}
          />
          <div className="mt-4 grid gap-5 lg:mt-8 lg:gap-10 lg:grid-cols-2 lg:items-center">
            <div className="flex lg:min-h-96 items-center justify-center rounded-2xl border border-slate-200 bg-white p-3 lg:p-8 shadow-lg">
              <Image
                src={product.image}
                alt={isFrench ? `Vue du produit ${product.name}` : `${product.name} product view`}
                width={800}
                priority
                sizes="(min-width: 1024px) 44vw, 90vw"
                className="h-44 sm:h-56 lg:h-auto lg:max-h-[460px] w-full object-contain"
              />
            </div>
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary-700">{subCategoryName ?? category.name}</p>
              <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-4xl xl:text-5xl">{product.name}</h1>
              <div className="mt-4 flex flex-wrap items-stretch gap-2">
                <QuoteLink locale={locale} context="model_hero" category={kind} productId={product.id} topic={quoteName}
                  label={isFrench ? 'Demander un devis' : 'Request a Quote'}
                  className="inline-flex min-h-12 items-center justify-center rounded-lg bg-primary-700 px-4 py-3 text-sm font-bold text-white hover:bg-primary-800" />
                {product.specs.map((spec) => (
                  <ProductPdfLink key={spec.pdf} productId={product.id} productName={product.name} href={spec.pdf} label={isFrench ? 'PDF (anglais)' : 'Datasheet PDF'} locale={locale} />
                ))}
              </div>
              <p className="mt-4 text-base leading-7 text-slate-700">{product.description}</p>
              <div className="flex flex-wrap items-center gap-x-5">
                <Link href={resolvedCategoryHref + (kind === 'gas' ? '#models-heading' : '#comparison')} className="mt-2 inline-flex min-h-11 items-center font-semibold text-primary-800 underline underline-offset-4">
                  {kind === 'gas' ? 'Gas project requirements' : isFrench ? 'Comparer les modèles' : 'Compare all models'} →
                </Link>
                <TrackedContactLink method="whatsapp" locale={locale} sourceContext="model_hero" href={site.whatsappUrl}
                  target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex min-h-11 items-center font-semibold text-green-800 underline underline-offset-4">
                  WhatsApp
                </TrackedContactLink>
              </div>
            </div>
          </div>
        </div>
      </section>

      {relatedProducts.length > 0 && (
        <section className="border-b border-slate-200 bg-slate-50 py-8">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-bold text-slate-950">{isFrench ? 'Quel modèle ' + family + ' choisir ?' : 'Which ' + family + ' meter fits your project?'}</h2>
            <ul className="mt-5 grid gap-4 md:grid-cols-3">
              {[entry, ...relatedProducts].map(({ product: option }) => (
                <li key={option.id} className="border-l-2 border-primary-300 pl-4 text-sm leading-6 text-slate-700">
                  {option.id === product.id || !option.slug ? (
                    <strong className="text-slate-950">{modelLabel(option, locale)} · {isFrench ? 'Ce modèle' : 'This model'}</strong>
                  ) : (
                    <Link href={productHref(option.slug)} className="font-bold text-primary-800 underline underline-offset-4">{modelLabel(option, locale)} →</Link>
                  )}
                  <p className="mt-1">{buyerFit(option, locale)}</p>
                </li>
              ))}
            </ul>
            {kind === 'electricity' && <nav aria-label={isFrench ? 'Vidéos en anglais' : 'Video guides'} className="mt-5 flex flex-wrap items-center gap-x-6 border-t border-slate-200 pt-2 text-sm">
              <span className="font-bold text-slate-950">{isFrench ? 'Vidéos en anglais' : 'Video guides'}</span>
              {[
                [videos.phase.path, isFrench ? 'Monophasé ou triphasé ?' : 'Single-phase or three-phase?'],
                ...(family === 'CA168' ? [
                  [videos.network.path, isFrench ? 'Autonome, GPRS ou LoRaWAN ?' : 'Standalone, GPRS or LoRaWAN?'],
                  [videos.split.path, isFrench ? 'Choisir le clavier' : 'Choose a keypad'],
                  [videos.topup.path, isFrench ? 'Exemple de recharge CA168' : 'CA168 top-up example'],
                  [videos.rejected.path, isFrench ? 'Jeton refusé' : 'Check a rejected token'],
                ] : []),
              ].map(([href, label]) => <Link key={href} href={href} hrefLang="en" className="inline-flex min-h-11 items-center font-semibold text-primary-800 underline underline-offset-4">{label} →</Link>)}
            </nav>}
            {kind === 'water' && (
              <nav aria-label={isFrench ? 'Guide vidéo en anglais' : 'Water meter video guide'} className="mt-5 flex flex-wrap items-center gap-x-6 border-t border-slate-200 pt-2 text-sm">
                <span className="font-bold text-slate-950">{isFrench ? 'Vidéo en anglais' : 'Video guide'}</span>
                <Link href={videos.water.path} hrefLang="en" className="inline-flex min-h-11 items-center font-semibold text-primary-800 underline underline-offset-4">
                  {isFrench ? 'Comparer les compteurs multijets et à ultrasons' : 'Compare multi-jet and ultrasonic water meters'}
                </Link>
                <Link href={videos.water.path + '#comparison'} hrefLang="en" className="inline-flex min-h-11 items-center font-semibold text-primary-800 underline underline-offset-4">
                  {isFrench ? 'Diamètres et plages de débit' : 'Pipe sizes and flow ranges'}
                </Link>
              </nav>
            )}
            <ProjectLinks category={kind} locale={locale} manufacturing={family === 'CA368'} />
          </div>
        </section>
      )}

      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:px-8">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary-700">{isFrench ? 'Configuration du produit' : 'Product configuration'}</p>
          <h2 className="mt-2 text-3xl font-bold text-slate-950">{isFrench ? 'Points forts' : 'Key features'}</h2>
          {product.highlights?.length ? (
            <ul className="mt-6 grid gap-4 sm:grid-cols-2">
              {product.highlights.map((highlight) => (
                <li key={highlight} className="flex gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm leading-7 text-slate-700">
                  <span aria-hidden="true" className="mt-2 h-2 w-2 shrink-0 rounded-full bg-primary-600" />
                  <span>{highlight}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 leading-7 text-slate-600">{isFrench ? 'Décrivez votre installation pour choisir les options adaptées à votre projet.' : 'Tell us about your installation to select the options for your project.'}</p>
          )}

          {product.applications?.length ? (
            <div className="mt-10">
              <h2 className="text-2xl font-bold text-slate-950">{isFrench ? 'Applications courantes' : 'Applications'}</h2>
              <ul className="mt-5 space-y-3">
                {product.applications.map((application) => (
                  <li key={application} className="flex gap-3 text-sm leading-7 text-slate-600">
                    <span aria-hidden="true" className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-slate-500" />
                    <span>{application}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>

        <div>
          {product.verifiedSpecs?.length ? (
            <div className="overflow-hidden rounded-xl border border-slate-200">
              <div className="bg-slate-950 px-5 py-4 text-white">
                <p className="text-sm font-semibold uppercase tracking-[0.15em] text-primary-300">{isFrench ? 'Détails techniques' : 'Technical details'}</p>
                <h2 className="mt-1 text-2xl font-bold">{isFrench ? 'Caractéristiques' : 'Specifications'}</h2>
              </div>
              <dl>
                {product.verifiedSpecs.map((spec, index) => (
                  <div key={spec.label} className={`grid gap-1 px-5 py-4 sm:grid-cols-[0.42fr_0.58fr] ${index % 2 === 0 ? 'bg-white' : 'bg-slate-50'}`}>
                    <dt className="font-semibold text-slate-900">{spec.label}</dt>
                    <dd className="text-slate-600">{spec.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-6">
              <h2 className="text-xl font-bold text-slate-950">{isFrench ? 'Demandez la fiche technique' : 'Request the specification'}</h2>
              <p className="mt-3 leading-7 text-slate-700">{isFrench ? 'Envoyez les paramètres de votre installation pour recevoir les caractéristiques et options adaptées à votre projet.' : 'Send your installation requirements to receive specifications and configuration options for your project.'}</p>
            </div>
          )}

          {product.confirmBeforeQuote?.length ? (
            <aside className="mt-6 rounded-xl border border-primary-100 bg-primary-50 p-6">
              <h2 className="text-2xl font-bold text-slate-950">{isFrench ? 'Préparez votre devis' : 'Build your quotation'}</h2>
              <ul className="mt-5 space-y-3">
                {product.confirmBeforeQuote.map((item) => (
                  <li key={item} className="flex gap-3 text-sm leading-7 text-slate-700">
                    <span aria-hidden="true" className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary-600" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </aside>
          ) : null}
        </div>
      </section>

      {!isFrench && <MeterStructureGuide productId={product.id} />}
      {!isFrench && kind === 'water' && <PracticalGuideLinks guides={['troubleshooting']} />}
      {!isFrench && product.id === 'ca168-gprs' && <PracticalGuideLinks guides={['gprs']} />}

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <InquiryCta
          topic={quoteName}
          category={kind}
          locale={locale}
          productId={product.id}
          productName={quoteName}
          description={isFrench
            ? 'Envoyez les conditions de fonctionnement, le lieu de pose, la communication, la quantité et les exigences de votre réseau pour obtenir un devis adapté à votre projet.'
            : 'Send your operating conditions, installation layout, communication needs, quantity and utility requirements for a quotation tailored to your project.'}
        />
      </section>
    </main>
  );
}
