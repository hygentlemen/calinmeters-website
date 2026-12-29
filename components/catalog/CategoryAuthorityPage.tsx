import { CalinVideo } from '@/components/guides/CalinVideo';
import videos from '@/data/calin-videos.json';
import { categoryName, buyerFit, modelLabel, ProjectLinks } from '@/components/catalog/ModelChoice';
import { QuoteLink } from '@/components/catalog/QuoteLink';
import { BuyerInquiryLink } from '@/components/catalog/BuyerInquiryLink';
import Image from '@/components/StaticImage';
import Link from 'next/link';
import type { FaqItem } from '@/data/faq';
import { categorySeoPages, type CategorySeoPage } from '@/data/seoPages';
import type { CatalogProduct } from '@/lib/catalog';
import { productPath } from '@/lib/site';
import { Breadcrumbs } from '@/components/catalog/Breadcrumbs';
import { InquiryCta } from '@/components/catalog/InquiryCta';
import { ProductPdfLink } from '@/components/catalog/ProductPdfLink';
import { MeterStructureGuide } from '@/components/guides/MeterStructureGuide';
import { PracticalGuideLinks } from '@/components/guides/PracticalGuideLinks';

interface CategoryAuthorityPageProps {
  seo: CategorySeoPage;
  products: CatalogProduct[];
  faqs: FaqItem[];
  locale?: 'en' | 'fr';
  productHref?: (slug: string) => string;
  relatedCategories?: Array<{ slug: string; primaryKeyword: string }>;
}

function ProductCard({
  entry,
  locale,
  productHref,
}: {
  entry: CatalogProduct;
  locale: 'en' | 'fr';
  productHref: (slug: string) => string;
}) {
  const { product, subCategoryName } = entry;

  if (!product.slug) return null;

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-primary-200 hover:shadow-lg">
      <Link href={productHref(product.slug)} className="flex aspect-[4/3] items-center justify-center bg-slate-50 p-5">
        <Image
          src={product.image}
          alt={locale === 'fr' ? `Vue du produit ${product.name}` : `${product.name} product view`}
          width={640}
          sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 90vw"
          className="h-full w-full object-contain"
        />
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-primary-700">
          {subCategoryName ?? entry.category.name}
        </p>
        <h2 className="mt-2 text-xl font-bold leading-snug text-slate-950">
          <Link href={productHref(product.slug)} className="hover:text-primary-700">
            {product.name}
          </Link>
        </h2>
        {product.model && <p className="mt-2 font-mono text-sm text-slate-500">{locale === 'fr' ? 'Modèle' : 'Model'} {product.model}</p>}
        <p className="mt-3 flex-1 text-sm leading-7 text-slate-600">{product.description}</p>
        <Link
          href={productHref(product.slug)}
          className="mt-5 inline-flex min-h-11 items-center justify-center rounded-lg bg-primary-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-800"
        >
          {locale === 'fr' ? 'Voir les détails du produit' : 'View product details'}
        </Link>
      </div>
    </article>
  );
}

export function CategoryAuthorityPage({
  seo,
  products,
  faqs,
  locale = 'en',
  productHref = productPath,
  relatedCategories,
}: CategoryAuthorityPageProps) {
  const isFrench = locale === 'fr';
  const category = categoryName(seo.slug);
  const hasComparison = seo.comparisonTitle && seo.comparisonAnswer;
  const heroImage = products[0]?.product.image;
  const availableRelatedCategories = relatedCategories
    ?? Object.values(categorySeoPages).filter((page) => page.slug !== seo.slug);

  return (
    <main className="bg-white">
      <section className="border-b border-slate-200 bg-gradient-to-br from-slate-50 via-white to-primary-50">
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8 lg:py-14">
          <Breadcrumbs
            locale={locale}
            items={[
              { label: isFrench ? 'Accueil' : 'Home', href: isFrench ? '/fr/' : '/' },
              { label: isFrench ? 'Produits' : 'Products', href: isFrench ? '/fr/#produits' : '/#products' },
              { label: seo.primaryKeyword },
            ]}
          />
          <div className="mt-5 grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary-700">{seo.eyebrow}</p>
              <h1 className="mt-3 max-w-4xl text-3xl font-bold tracking-tight text-slate-950 sm:text-5xl">{seo.h1}</h1>
              <div className="mt-5 flex flex-wrap gap-3">
                <QuoteLink locale={locale} topic={seo.primaryKeyword} category={category} context="category_hero" label={isFrench ? 'Demander un devis' : 'Request a Quote'} />
                <a href={hasComparison ? '#comparison' : '#models-heading'} className="inline-flex min-h-12 items-center justify-center rounded-lg border border-primary-700 px-4 font-semibold text-primary-800 hover:bg-primary-50">
                  {isFrench ? 'Comparer les modèles' : hasComparison ? 'Compare models' : 'View gas meter'}
                </a>
              </div>
              <div className="mt-6 rounded-xl border-l-4 border-primary-600 bg-white p-5 shadow-sm">
                {seo.directQuestion ? (
                  <h2 className="text-lg font-bold leading-snug text-primary-800">{seo.directQuestion}</h2>
                ) : (
                  <p className="text-sm font-bold uppercase tracking-[0.12em] text-primary-700">{isFrench ? 'En bref' : 'At a glance'}</p>
                )}
                <p className="mt-2 text-base leading-7 text-slate-700">{seo.directAnswer}</p>
              </div>
              <p className="mt-6 max-w-4xl text-base leading-8 text-slate-600">{seo.intro}</p>
              <ProjectLinks category={category} locale={locale} manufacturing={category === 'electricity'} />
            </div>
            {heroImage && (
              <div className="flex min-h-80 items-center justify-center rounded-2xl border border-slate-200 bg-white p-8 shadow-lg">
                <Image
                  src={heroImage}
                  alt={isFrench ? `${seo.primaryKeyword} CalinMeters` : `${seo.primaryKeyword} from CalinMeters`}
                  width={720}
                  priority
                  sizes="(min-width: 1024px) 36vw, 90vw"
                  className="h-auto max-h-[360px] w-full object-contain"
                />
              </div>
            )}
          </div>
        </div>
      </section>

      {category === 'electricity' && (
        <section id="keypad-guide" className="mx-auto grid max-w-7xl scroll-mt-24 items-center gap-6 px-4 pt-10 sm:px-6 lg:grid-cols-2 lg:gap-x-14 lg:px-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-950 sm:text-3xl">{isFrench ? 'Clavier intégré ou CIU séparée ?' : 'Built-in keypad or separate CIU?'}</h2>
            <p className="mt-4 leading-7 text-slate-700">{isFrench
              ? 'Si le compteur se trouve sur un poteau ou dans un coffret fermé, une CIU compatible permet la saisie du jeton à l’intérieur. Vérifiez la liaison locale séparément du réseau de télérelève.'
              : 'Check where residents will enter their tokens. A compatible indoor keypad can serve a meter in a locked cabinet. Choose the local keypad link separately from the network used to collect readings.'}</p>
            <Link className="mt-4 inline-flex min-h-11 items-center font-semibold text-primary-800 underline underline-offset-4" href={videos.split.path} hrefLang="en">
              {isFrench ? 'Voir la vidéo et le comparatif en anglais' : 'Compare five CALIN electricity meters'} →
            </Link>
          </div>
          {!isFrench && <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1"><CalinVideo id="split" /></div>}
          <nav aria-label={isFrench ? 'Autres vidéos de sélection en anglais' : 'More selection videos'} className="border-t border-slate-200 pt-4 text-sm">
            <p className="font-bold text-slate-950">{isFrench ? 'Autres vidéos en anglais' : 'More selection videos'}</p>
            <div className="flex flex-wrap gap-x-6">
              <Link href={videos.phase.path} hrefLang="en" className="inline-flex min-h-11 items-center font-semibold text-primary-800 underline underline-offset-4">
                {isFrench ? 'Monophasé ou triphasé ?' : 'Single-phase or three-phase?'}
              </Link>
              <Link href={videos.network.path} hrefLang="en" className="inline-flex min-h-11 items-center font-semibold text-primary-800 underline underline-offset-4">
                {isFrench ? 'CA168 autonome, GPRS ou LoRaWAN ?' : 'CA168 standalone, GPRS or LoRaWAN?'}
              </Link>
            </div>
          </nav>
        </section>
      )}

      {category === 'water' && (
        <section id="water-selection-guide" className="mx-auto grid max-w-7xl scroll-mt-24 items-center gap-6 px-4 pt-10 sm:px-6 lg:grid-cols-2 lg:gap-14 lg:px-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-950 sm:text-3xl">
              {isFrench ? 'Compteur multijet ou à ultrasons ?' : 'Multi-jet or ultrasonic water meter?'}
            </h2>
            <p className="mt-4 leading-7 text-slate-700">{isFrench
              ? 'Pour un branchement DN40, examinez le CA568-R01 multijet en laiton. Si votre cahier des charges impose le DN20 et un rapport R250, le CA568-R22 à ultrasons répond à ces deux critères.'
              : 'For a DN40 connection, consider the CA568-R01 brass multi-jet meter. If you need DN20 and a range ratio of R250, the CA568-R22 ultrasonic model meets both requirements.'}</p>
            <Link href={videos.water.path} hrefLang="en" className="mt-4 inline-flex min-h-11 items-center font-semibold text-primary-800 underline underline-offset-4">
              {isFrench ? 'Voir la vidéo et les fiches techniques en anglais' : 'Compare CA568 models and datasheets'}
            </Link>
          </div>
          {isFrench ? (
            <Link href={videos.water.path} hrefLang="en" className="block overflow-hidden rounded-xl shadow-sm hover:shadow-md">
              {/* The video cover is a static media asset outside the product image manifest. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/media/calin/water.jpg" width={1920} height={1080} loading="lazy" className="aspect-video w-full object-cover"
                alt="Regarder la vidéo en anglais sur les compteurs d’eau prépayés multijets et à ultrasons" />
            </Link>
          ) : <CalinVideo id="water" />}
        </section>
      )}

      {seo.buyerPaths && (
        <section id="project-buyers" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary-700">{isFrench ? 'Préparez votre achat' : 'Plan your procurement'}</p>
          <h2 className="mt-2 text-3xl font-bold text-slate-950">{isFrench ? 'Votre activité et vos besoins' : 'Start with your project role'}</h2>
          <div className={`mt-8 grid gap-6 md:grid-cols-2 ${seo.buyerPaths.length === 3 ? 'lg:grid-cols-3' : ''}`}>
            {seo.buyerPaths.map((buyer) => (
              <article key={buyer.id} className="flex flex-col rounded-2xl border border-slate-200 p-6">
                <h3 className="text-xl font-bold text-slate-950">{buyer.title}</h3>
                <p className="mb-6 mt-3 flex-1 leading-7 text-slate-600">{buyer.text}</p>
                <BuyerInquiryLink buyer={buyer.id} label={buyer.action} topic={buyer.title} category={category} locale={locale} />
                {buyer.guideHref && <Link href={buyer.guideHref} className="mt-4 py-2 text-center font-semibold text-primary-700 underline">{isFrench ? 'Voir la solution (anglais)' : 'Explore the solution'}</Link>}
              </article>
            ))}
          </div>
          {!isFrench && seo.slug === 'sts-prepaid-electricity-meter' && <p className="mt-6 text-sm leading-6 text-slate-600">
            Project resources: <a className="underline hover:text-primary-700" href="https://www.sts.org.za/sts-introduction.html">How STS works</a>
            {' and '}<a className="underline hover:text-primary-700" href="https://www.dares.rea.gov.ng/mini-grid.html">REA DARES mini-grid programme</a>.
          </p>}
        </section>
      )}

      <section aria-labelledby="models-heading" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary-700">{isFrench ? 'Notre gamme' : 'Product range'}</p>
          <h2 id="models-heading" className="scroll-mt-24 mt-2 text-3xl font-bold text-slate-950">{isFrench ? 'Comparer les configurations disponibles' : 'Compare available configurations'}</h2>
          <p className="mt-4 leading-7 text-slate-600">
            {isFrench
              ? 'Consultez les caractéristiques, les applications et les options de chaque modèle, puis téléchargez sa fiche technique PDF.'
              : 'Explore each model’s specifications, applications and configuration options, and download its PDF datasheet.'}
          </p>
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((entry) => <ProductCard key={entry.product.id} entry={entry} locale={locale} productHref={productHref} />)}
        </div>
      </section>

      {seo.comparisonTitle && seo.comparisonAnswer && (
        <section id="comparison" aria-labelledby="comparison-heading" className="scroll-mt-20 border-y border-slate-200 bg-white py-7 lg:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary-700">{isFrench ? 'Comparaison des modèles' : 'Model comparison'}</p>
            <h2 id="comparison-heading" className="mt-2 max-w-4xl text-2xl sm:text-3xl font-bold text-slate-950">{seo.comparisonTitle}</h2>
            <p className="mt-4 max-w-4xl leading-8 text-slate-600">{seo.comparisonAnswer}</p>
            <div className="mt-8 overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
              <table className="block w-full border-collapse text-left lg:table">
                <thead className="sr-only bg-slate-950 lg:not-sr-only text-white">
                  <tr>
                    <th scope="col" className="px-5 py-4 text-sm font-semibold">{isFrench ? 'Modèle et configuration' : 'Model and configuration'}</th>
                    <th scope="col" className="px-5 py-4 text-sm font-semibold">{isFrench ? 'Caractéristiques clés' : 'Key specifications'}</th>
                    <th scope="col" className="px-5 py-4 text-sm font-semibold">{isFrench ? "Type d'application" : 'Buyer fit'}</th>
                    <th scope="col" className="px-5 py-4 text-sm font-semibold">{isFrench ? 'Fiche technique' : 'Specification'}</th>
                  </tr>
                </thead>
                <tbody className="block divide-y divide-slate-200 lg:table-row-group">
                  {products.map(({ product, subCategoryName }) => {
                    const specification = product.specs[0];

                    return (
                      <tr key={product.id} className="block py-3 align-top lg:table-row lg:py-0">
                        <th scope="row" className="block px-5 py-2 font-normal lg:table-cell lg:py-5">
                          {product.slug ? (
                            <Link href={productHref(product.slug)} className="font-bold text-primary-800 underline underline-offset-4 hover:text-primary-700">
                              {modelLabel(product, locale)}
                            </Link>
                          ) : (
                            <span className="font-bold text-slate-950">{modelLabel(product, locale)}</span>
                          )}
                          <span className="mt-1 block text-sm leading-6 text-slate-600">{subCategoryName ?? product.name}</span>
                        </th>
                        <td className="block px-5 py-2 lg:table-cell lg:py-5">
                          <ul className="space-y-2 text-sm leading-6 text-slate-600">
                            {product.verifiedSpecs?.filter(({ label }) => category === 'water'
                              ? /^(Nominal sizes|Diamètres nominaux|Range ratio|Rapport de plage|Prepayment input|Saisie du prépaiement|Communication)$/.test(label)
                              : /^(Phase|Current|CT input current|Courant|Communication|CIU communication|Options de communication)/.test(label)
                            ).map((spec) => (
                              <li key={spec.label}>
                                <span className="font-semibold text-slate-800">{spec.label}:</span> {spec.value}
                              </li>
                            ))}
                          </ul>
                        </td>
                        <td className="block px-5 py-2 lg:table-cell lg:py-5 text-sm leading-6 text-slate-600">{buyerFit(product, locale)}</td>
                        <td className="block px-5 py-2 lg:table-cell lg:py-5">
                          {specification ? (
                            <ProductPdfLink
                              productId={product.id}
                              productName={product.name}
                              href={specification.pdf}
                              label={isFrench ? 'Fiche technique en anglais (PDF)' : 'Download PDF'}
                              locale={locale}
                            />
                          ) : (
                            <span className="text-sm text-slate-500">{isFrench ? 'Demander la fiche technique actuelle' : 'Request current specification'}</span>
                          )}
                          <QuoteLink category={category} topic={modelLabel(product, locale)} productId={product.id} locale={locale} context="comparison"
                            label={isFrench ? 'Demander un devis' : 'Request a Quote'}
                            className="mt-1 flex min-h-11 items-center text-sm font-semibold text-primary-800 underline underline-offset-4" />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="mt-4 text-sm leading-6 text-slate-500">
              {seo.comparisonNote ?? (isFrench
                ? 'Indiquez les conditions de service, la communication et la pose souhaitées pour choisir la configuration adaptée à votre projet.'
                : 'Share your service conditions, communication network and installation layout to select the configuration for your project.')}
            </p>
          </div>
        </section>
      )}

      {seo.operationGuide && <section id="water-operations" className="scroll-mt-24 border-t border-slate-200 bg-primary-50 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-primary-700">{isFrench ? 'Exploitation et maintenance' : 'Operations and maintenance'}</p>
          <h2 className="mt-3 max-w-4xl text-3xl font-bold text-slate-950">{seo.operationGuide.title}</h2>
          <p className="mt-4 max-w-4xl leading-8 text-slate-700">{seo.operationGuide.intro}</p>
          <div className="mt-8 grid gap-5 md:grid-cols-2">{seo.operationGuide.steps.map(step => <article key={step.title} className="rounded-xl border border-primary-100 bg-white p-6">
            <h3 className="text-xl font-bold text-slate-950">{step.title}</h3><p className="mt-3 leading-7 text-slate-600">{step.text}</p>
          </article>)}</div>
          <div className="my-8 rounded-xl border border-primary-100 bg-white p-6">
            <h3 className="text-lg font-bold text-slate-950">{isFrench ? 'Fiches techniques des modèles' : 'Model datasheets'}</h3>
            <p className="mt-2 text-sm leading-7 text-slate-600">{isFrench ? 'Comparez les débits et les diamètres, puis précisez la fonction et le matériau de vanne nécessaires à votre installation.' : 'Compare flow ranges and sizes, then specify the valve function and material required for your installation.'}</p>
            <ul className="mt-4 space-y-4">{products.map(({ product, subCategoryName }) => product.specs[0] && product.slug ? <li key={product.id} className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <Link href={productHref(product.slug)} className="font-semibold text-primary-800 underline">{product.model} — {subCategoryName ?? product.name}</Link>
              <ProductPdfLink productId={product.id} productName={product.name} href={product.specs[0].pdf} label={isFrench ? 'Fiche technique en anglais (PDF)' : 'Download PDF'} locale={locale} />
            </li> : null)}</ul>
          </div>
          <InquiryCta category="water" topic={isFrench ? 'la vanne et l’exploitation de votre réseau d’eau' : 'water-meter valve and operating requirements'} locale={locale} description={isFrench ? 'Précisez le débit, la pression, la qualité de l’eau, le matériau de vanne demandé, les règles de crédit et la procédure de maintenance.' : 'Send the flow range, pressure, water quality, valve material and credit rules so we can help select your water-meter configuration.'} />
        </div>
      </section>}

      <section className="bg-slate-50 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary-700">{isFrench ? "Guide de sélection pour l'acheteur" : 'Buyer selection guide'}</p>
          <h2 className="mt-2 text-3xl font-bold text-slate-950">{seo.selectionTitle}</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-5">
            {seo.selectionSteps.map((step, index) => (
              <article key={step.title} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary-100 text-sm font-bold text-primary-800">{index + 1}</span>
                <h3 className="mt-4 text-lg font-bold text-slate-950">{step.title}</h3>
                <p className="mt-2 text-sm leading-7 text-slate-600">{step.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:px-8">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary-700">{isFrench ? 'Fonctionnement STS' : 'STS workflow'}</p>
          <h2 className="mt-2 text-3xl font-bold text-slate-950">{seo.workflowTitle}</h2>
          <p className="mt-4 leading-7 text-slate-600">{seo.workflowIntro}</p>
          <ol className="mt-7 space-y-4">
            {seo.workflowSteps.map((step) => (
              <li key={step.title} className="rounded-xl border border-slate-200 p-5">
                <h3 className="font-bold text-slate-950">{step.title}</h3>
                <p className="mt-2 text-sm leading-7 text-slate-600">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
        <aside className="rounded-2xl bg-slate-950 p-7 text-white shadow-xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary-300">{isFrench ? 'Liste pour le devis' : 'Quotation checklist'}</p>
          <h2 className="mt-2 text-2xl font-bold">{isFrench ? 'Informations à joindre à votre demande' : 'Information to send with your inquiry'}</h2>
          <ul className="mt-6 space-y-4">
            {seo.quotationChecklist.map((item) => (
              <li key={item} className="flex gap-3 text-sm leading-6 text-slate-200">
                <span aria-hidden="true" className="mt-2 h-2 w-2 shrink-0 rounded-full bg-primary-400" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <a className="mt-6 inline-flex min-h-11 items-center font-semibold text-primary-200 underline underline-offset-4" href={isFrench ? '/downloads/grille-technique.csv' : '/downloads/tender-response.csv'} download>
            {isFrench ? 'Télécharger la grille de réponse technique (CSV)' : 'Download a blank tender response sheet (CSV)'}
          </a>
        </aside>
      </section>

      {!isFrench && seo.slug === 'sts-prepaid-electricity-meter' && <>
        <MeterStructureGuide />
        <PracticalGuideLinks guides={['gprs']} />
      </>}
      {!isFrench && seo.slug === 'sts-prepaid-water-meter' && <PracticalGuideLinks guides={['troubleshooting']} />}

      <section className="border-y border-slate-200 bg-slate-50 py-16">
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <p className="text-center text-sm font-semibold uppercase tracking-[0.18em] text-primary-700">{isFrench ? 'Questions des acheteurs' : 'Buyer questions'}</p>
          <h2 className="mt-2 text-center text-3xl font-bold text-slate-950">{isFrench ? 'Questions fréquentes' : 'Frequently asked questions'}</h2>
          <div className="mt-8 space-y-4">
            {faqs.map((faq) => (
              <details key={faq.question} className="group rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <summary className="cursor-pointer list-none pr-8 font-semibold text-slate-950 marker:content-none">
                  {faq.question}
                </summary>
                <p className="mt-4 border-t border-slate-100 pt-4 leading-7 text-slate-600">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-12">
          <InquiryCta
            category={category}
            topic={seo.primaryKeyword}
            productName={seo.primaryKeyword}
            locale={locale}
            description={isFrench
              ? 'Envoyez les conditions de service, le plan de communication, la quantité et les exigences de votre réseau. CalinMeters vous aide à choisir le modèle et à préparer votre devis.'
              : 'Send your service conditions, communication plan, quantity and utility requirements. CalinMeters will help you select a model and prepare your quotation.'}
          />
        </div>
        <div className="rounded-xl border border-slate-200 p-6">
          <h2 className="text-xl font-bold text-slate-950">{isFrench ? 'Catégories associées de compteurs prépayés' : 'Related prepaid meter categories'}</h2>
          <div className="mt-4 flex flex-wrap gap-3">
            {availableRelatedCategories.map((page) => (
              <Link key={page.slug} href={productHref(page.slug)} className="rounded-full bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-primary-100 hover:text-primary-800">
                {page.primaryKeyword}
              </Link>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
