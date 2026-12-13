import type { ReactNode } from 'react';
import Link from 'next/link';
import { getProductById } from '@/lib/catalog';
import { productPath } from '@/lib/site';

export const guideLink = 'font-semibold text-primary-700 underline decoration-primary-300 underline-offset-4 hover:text-primary-900';

export function Model({ id, variant }: { id: string; variant?: string }) {
  const product = getProductById(id)?.product;
  if (!product?.slug || !product.model) throw new Error(`Missing catalog model for ${id}`);
  return <Link className={guideLink} href={productPath(product.slug)}>{product.model}{variant && ` ${variant}`}</Link>;
}

export function GuideSection({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return <section id={id} className="scroll-mt-24 space-y-6 border-t border-slate-200 py-10 leading-7 text-slate-700 sm:py-14">
    <h2 className="max-w-4xl text-balance text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">{title}</h2>
    {children}
  </section>;
}

export function ProcessFlow({ label, steps }: { label: string; steps: string[] }) {
  return <ol aria-label={label} className="flex flex-col items-stretch gap-1 md:flex-row md:gap-3">
    {steps.map((step, i) => <li key={step} className="flex flex-1 flex-col items-center gap-1 md:flex-row md:gap-3">
      {i > 0 && (
        <svg aria-hidden="true" className="h-5 w-5 shrink-0 rotate-90 text-primary-600 md:rotate-0" viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 12h18m-7-7 7 7-7 7" />
        </svg>
      )}
      <span className={`flex w-full items-center justify-center self-stretch rounded-lg px-3 py-2 text-center text-sm font-semibold leading-6 md:py-4 ${i === 0 ? 'bg-primary-800 text-white' : 'bg-primary-50 text-primary-900'}`}>{step}</span>
    </li>)}
  </ol>;
}

type ComparisonRow = [string, ReactNode, ReactNode];

export function Compare({ headings, rows }: { headings: [string, string, string]; rows: ComparisonRow[] }) {
  return <table className="block w-full text-left md:table md:table-fixed">
    <thead className="sr-only bg-slate-100 text-sm text-slate-700 md:not-sr-only md:table-header-group">
      <tr>{headings.map((h, i) => <th key={h} scope="col" className={`px-4 py-3 ${i === 0 ? 'w-1/4' : ''}`}>{h}</th>)}</tr>
    </thead>
    <tbody className="block divide-y divide-slate-200 md:table-row-group">
      {rows.map(([label, left, right]) => <tr key={label} className="block py-4 md:table-row">
        <th scope="row" className="block align-top font-semibold text-slate-950 md:table-cell md:p-4">{label}</th>
        {[left, right].map((cell, i) => <td key={headings[i + 1]} className="mt-3 block align-top md:table-cell md:p-4">
          <span aria-hidden="true" className="block text-sm font-semibold text-primary-800 md:hidden">{headings[i + 1]}</span>
          {cell}
        </td>)}
      </tr>)}
    </tbody>
  </table>;
}
