import Link from 'next/link';
import { meterStructures, type MeterStructure } from '@/data/meter-structure';
import { getProductById } from '@/lib/catalog';
import { productPath } from '@/lib/site';

function Marker({ x, y, number }: { x: number; y: number; number: number }) {
  return (
    <g aria-hidden="true">
      <circle cx={x} cy={y} r="15" fill="#0369a1" stroke="white" strokeWidth="3" />
      <text x={x} y={y + 5} textAnchor="middle" fill="white" fontSize="14" fontWeight="700">{number}</text>
    </g>
  );
}

function MeterFeatureMap({ structure, model }: { structure: MeterStructure; model: string }) {
  const prefix = `feature-map-${structure.productId}`;
  const wide = structure.format === 'three-phase';
  const left = wide ? 91 : 106;
  const width = wide ? 238 : 208;

  return (
    <svg
      viewBox="0 0 420 380"
      role="img"
      aria-labelledby={`${prefix}-title ${prefix}-description`}
      className="mx-auto h-auto w-full max-w-md"
    >
      <title id={`${prefix}-title`}>{`${model} external feature map`}</title>
      <desc id={`${prefix}-description`}>
        {`Simplified front layout: 1 meter display, 2 keypad, 3 lower terminal cover${structure.modular ? ', 4 upper communication-module compartment' : ''}. The numbered text below explains each part. This is not a wiring drawing.`}
      </desc>
      <rect x={left} y="22" width={width} height="334" rx="22" fill="white" stroke="#94a3b8" strokeWidth="2" />
      {structure.modular && (
        <g>
          <path d={`M ${left + 2} 84 H ${left + width - 2}`} fill="none" stroke="#94a3b8" strokeWidth="2" />
          <rect x="183" y="49" width="54" height="5" rx="2.5" fill="#cbd5e1" />
          <Marker x={left + width - 12} y={55} number={4} />
        </g>
      )}
      <rect x="146" y={structure.modular ? 105 : 69} width="128" height="62" rx="7" fill="#e0f2fe" stroke="#64748b" strokeWidth="2" />
      <path d={`M 164 ${structure.modular ? 145 : 109} H 218`} stroke="#94a3b8" strokeWidth="4" strokeLinecap="round" />
      <Marker x={141} y={structure.modular ? 126 : 90} number={1} />
      <g fill="#cbd5e1">
        {[0, 1, 2].map(index => <circle key={index} cx={184 + index * 26} cy={structure.modular ? 184 : 148} r="3" />)}
      </g>
      <rect x="175" y={structure.modular ? 204 : 173} width="105" height="78" rx="8" fill="#f1f5f9" stroke="#94a3b8" />
      {Array.from({ length: 12 }, (_, index) => (
        <rect
          key={index}
          x={183 + (index % structure.keypadColumns) * (structure.keypadColumns === 4 ? 23 : 31)}
          y={(structure.modular ? 212 : 181) + Math.floor(index / structure.keypadColumns) * (structure.keypadColumns === 4 ? 22 : 16)}
          width={structure.keypadColumns === 4 ? 18 : 25}
          height="11"
          rx="3"
          fill={index === 11 ? '#0c4a6e' : '#cbd5e1'}
        />
      ))}
      <Marker x={282} y={structure.modular ? 222 : 191} number={2} />
      <path d={`M ${left + 1} 298 H ${left + width - 1}`} stroke="#94a3b8" strokeWidth="2" />
      <path d={`M ${left + 16} 316 H ${left + width - 16} V 337 H ${left + 16} Z`} fill="#e2e8f0" />
      <circle cx="210" cy="309" r="4" fill="#94a3b8" />
      <Marker x={left + 12} y={326} number={3} />
    </svg>
  );
}

function CiuFeatureMap() {
  return (
    <svg viewBox="0 0 150 220" role="img" aria-label="Illustrative separate CIU with a display and keypad; the supplied enclosure and power connection vary by configuration" className="mx-auto h-44 w-32 shrink-0">
      <rect x="30" y="10" width="90" height="200" rx="17" fill="white" stroke="#94a3b8" strokeWidth="2" />
      <rect x="44" y="38" width="62" height="43" rx="5" fill="#e0f2fe" stroke="#64748b" />
      {Array.from({ length: 12 }, (_, index) => <rect key={index} x={44 + (index % 3) * 22} y={105 + Math.floor(index / 3) * 19} width="18" height="13" rx="4" fill={index === 11 ? '#0c4a6e' : '#cbd5e1'} />)}
    </svg>
  );
}

export function MeterStructureGuide({ productId }: { productId?: string }) {
  const selected = productId
    ? meterStructures.filter(structure => structure.productId === productId)
    : meterStructures.filter(structure => ['ca168-gprs', 'ca368-sts'].includes(structure.productId));

  if (selected.length === 0) return null;

  return (
    <section id="meter-structure" aria-labelledby="meter-structure-heading" className="scroll-mt-24 border-y border-slate-200 bg-slate-50 py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary-700">Meter and customer interface</p>
        <h2 id="meter-structure-heading" className="mt-3 text-3xl font-bold tracking-tight text-slate-950">Know the parts. Confirm the exact model.</h2>
        <p className="mt-4 max-w-3xl leading-7 text-slate-600">
          CA168 and CA368 identify product families. Use the full model reference, the fitted communication option and the supplied CIU configuration when comparing a sample with your order.
        </p>

        <div className={`mt-8 grid gap-6 ${productId ? '' : 'xl:grid-cols-2'}`}>
          {selected.map(structure => {
            const product = getProductById(structure.productId)?.product;
            if (!product?.model || !product.slug) return null;
            return (
              <article key={structure.productId} className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
                <div className="border-b border-slate-100 px-6 py-5">
                  <h3 className="font-mono text-xl font-bold text-slate-950">{product.model}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{structure.configuration}</p>
                </div>
                <div className={productId ? 'grid gap-4 p-6 md:grid-cols-[0.9fr_1.1fr] md:items-center' : 'p-6'}>
                  <figure>
                    <MeterFeatureMap structure={structure} model={product.model} />
                    <figcaption className="mt-2 text-center text-xs leading-5 text-slate-500">Simplified feature map. Not to scale or a wiring diagram.</figcaption>
                  </figure>
                  <ol className={productId ? 'space-y-5' : 'mt-6 space-y-5'}>
                    {structure.features.map(feature => (
                      <li key={feature.number} className="flex gap-3">
                        <span aria-hidden="true" className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sky-700 text-sm font-bold text-white">{feature.number}</span>
                        <div>
                          <h4 className="font-semibold text-slate-950"><span className="sr-only">{feature.number}. </span>{feature.title}</h4>
                          <p className="mt-1 text-sm leading-6 text-slate-600">{feature.description}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
                <div className="flex flex-wrap gap-x-6 gap-y-2 border-t border-slate-100 px-6 py-4 text-sm font-semibold text-primary-700">
                  {!productId && <Link href={productPath(product.slug)} className="inline-flex min-h-11 items-center underline underline-offset-4">View {product.model}</Link>}
                  {product.specs[0] && <a href={product.specs[0].pdf} className="inline-flex min-h-11 items-center underline underline-offset-4">{product.model} specification (PDF)</a>}
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <aside className="flex flex-col gap-5 rounded-2xl border border-primary-100 bg-white p-6 sm:flex-row sm:items-center">
            <CiuFeatureMap />
            <div>
              <h3 className="text-xl font-bold text-slate-950">If a separate CIU is supplied</h3>
              <p className="mt-3 text-sm leading-7 text-slate-600">The Customer Interface Unit gives the user a separate display and keypad. Its link to the meter is distinct from the meter’s connection to a remote management system.</p>
              <p className="mt-3 text-sm leading-7 text-slate-600">Confirm the CIU model, power supply and communication method with the meter configuration. A similar-looking CIU does not establish compatibility.</p>
              <p className="mt-3 text-xs leading-5 text-slate-500">CIU illustration only; enclosure and connections vary.</p>
            </div>
          </aside>
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h3 className="text-xl font-bold text-slate-950">Match the full model reference</h3>
            <p className="mt-3 text-sm leading-7 text-slate-600">These references match the published product pages and their linked specification sheets. Confirm hardware, firmware and ordered options when reviewing a sample.</p>
            <dl className="mt-5 divide-y divide-slate-100">
              {meterStructures.map(structure => {
                const product = getProductById(structure.productId)?.product;
                if (!product?.model || !product.slug) return null;
                return (
                  <div key={structure.productId} className="grid gap-1 py-3 sm:grid-cols-[8.5rem_1fr] sm:gap-4">
                    <dt className="font-mono text-sm font-bold text-primary-700"><Link href={productPath(product.slug)} className="underline underline-offset-4">{product.model}</Link></dt>
                    <dd className="text-sm leading-6 text-slate-600">{structure.configuration}</dd>
                  </div>
                );
              })}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
