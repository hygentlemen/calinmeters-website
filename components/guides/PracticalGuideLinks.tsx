import Link from 'next/link';
import { buyerGuides, type BuyerGuideKey } from '@/data/buyer-guides';

export function PracticalGuideLinks({ guides }: { guides: BuyerGuideKey[] }) {
  return (
    <section className="border-y border-slate-200 bg-slate-50 py-12" aria-label="Practical metering guides">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary-700">From selection to operation</p>
        <h2 className="mt-2 text-3xl font-bold text-slate-950">Practical guides and checklists</h2>
        <div className={`mt-7 grid gap-5 ${guides.length > 1 ? 'md:grid-cols-2' : 'max-w-3xl'}`}>
          {guides.map(key => {
            const guide = buyerGuides[key];
            return <article key={key} className="rounded-xl border border-slate-200 bg-white p-6">
              <h3 className="text-xl font-semibold text-slate-950"><Link className="underline decoration-primary-200 underline-offset-4 hover:text-primary-700" href={guide.href}>{guide.title}</Link></h3>
              <p className="mt-3 text-sm leading-7 text-slate-600">{guide.description}</p>
              <Link className="mt-4 inline-flex min-h-11 items-center font-semibold text-primary-700" href={guide.href}>Open guide <span aria-hidden="true" className="ml-2">→</span></Link>
            </article>;
          })}
        </div>
      </div>
    </section>
  );
}
