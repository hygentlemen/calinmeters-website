import { QuoteLink } from '@/components/catalog/QuoteLink';
import Link from 'next/link';
import { JsonLd } from '@/components/JsonLd';
import videos from '@/data/calin-videos.json';
import { absoluteUrl, site } from '@/lib/site';

type Film = keyof typeof videos;

/** Keep the single player in the first screen, ahead of the selection guide. */
export function WatchIntro({ id, heading, summary }: { id: Film; heading?: string; summary: string }) {
  return (
    <section id="watch" aria-labelledby="watch-title" className="scroll-mt-24">
      <h1 id="watch-title" className="mb-4 mt-3 text-balance text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl lg:text-4xl">
        {heading ?? videos[id].title}
      </h1>
      <CalinVideo id={id} watchPage />
      <p className="mt-5 max-w-4xl text-base leading-7 text-slate-700 sm:text-lg sm:leading-8">{summary}</p>
    </section>
  );
}

export function CalinVideo({ id, watchPage = false }: { id: Film; watchPage?: boolean }) {
  const film = videos[id];
  const url = absoluteUrl(film.path);
  const embedUrl = 'https://www.youtube-nocookie.com/embed/' + film.youtube;
  const duration = Math.floor(film.duration / 60) + ':' + String(film.duration % 60).padStart(2, '0');
  return (
    <figure className="min-w-0 scroll-mt-24" id={watchPage ? 'video' : undefined}>
      {watchPage && <JsonLd data={{
        '@context': 'https://schema.org',
        '@type': 'VideoObject',
        '@id': url + '#video',
        mainEntityOfPage: { '@id': url + '#webpage' },
        name: film.title,
        description: film.description,
        uploadDate: film.uploadDate,
        duration: 'PT' + film.duration + 'S',
        inLanguage: 'en',
        thumbnailUrl: [absoluteUrl('/media/calin/' + id + '.jpg')],
        embedUrl,
        transcript: film.transcript,
        publisher: { '@type': 'Organization', '@id': site.url + '/#organization', name: site.legalName, url: site.url },
      }} />}
      <iframe
        className="block aspect-video h-auto w-full rounded-xl border-0 bg-slate-950 shadow-sm"
        width="960"
        height="540"
        title={film.title}
        src={embedUrl}
        referrerPolicy="strict-origin-when-cross-origin"
        loading={watchPage ? 'eager' : 'lazy'}
        allow="encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
      />
      <figcaption className="mt-3">
        <div className="flex flex-wrap items-center justify-between gap-x-4 text-sm">
          <span className="font-medium text-slate-600">English · {duration}</span>
          <a href={'https://www.youtube.com/watch?v=' + film.youtube} target="_blank" rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center font-semibold text-primary-800 underline underline-offset-4">
            Watch on YouTube ↗
          </a>
        </div>
        {watchPage ? (
          <details className="mt-1 rounded-xl border border-slate-200 bg-white px-4">
            <summary className="cursor-pointer py-3 font-semibold text-slate-900">Read the English transcript</summary>
            <p className="border-t border-slate-200 py-4 text-base leading-7 text-slate-700">{film.transcript}</p>
          </details>
        ) : (
          <Link href={film.path} className="inline-flex min-h-11 items-center text-sm font-semibold text-primary-800 underline underline-offset-4">
            Open the guide and transcript →
          </Link>
        )}
      </figcaption>
    </figure>
  );
}

export function BrandFilm() {
  return (
    <section id="calin-film" className="mx-auto grid max-w-7xl scroll-mt-20 items-center gap-6 px-4 py-10 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14 lg:px-8 lg:py-14">
      <div>
        <p className="text-sm font-bold uppercase tracking-[0.16em] text-primary-700">20 Digits · A CALIN film</p>
        <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 lg:text-4xl">How does a prepaid meter turn a code into credit?</h2>
        <p className="mt-4 leading-7 text-slate-700">
          See a meter accept an STS token, a resident use an indoor keypad and a utility collect readings remotely.
          Then step inside the factory for a look at calibration and testing.
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
          <QuoteLink context="home_film" topic="Prepaid meter configuration and project quote" label="Request a project quote" />
        </div>
        <nav aria-label="Meter selection videos" className="mt-6 border-t border-slate-200 pt-4">
          <h3 className="font-semibold text-slate-900">Which meter fits your project?</h3>
          <div className="mt-1 grid gap-x-4 text-sm sm:grid-cols-2">
            {([
              ['phase', 'Single or three phase?'],
              ['network', 'GPRS, LoRaWAN or standalone?'],
              ['split', 'Built-in or separate keypad?'],
              ['water', 'Multi-jet or ultrasonic water meter?'],
            ] as const).map(([key, label]) => (
              <Link key={key} href={videos[key].path} className="inline-flex min-h-11 items-center py-2 font-semibold text-primary-800 underline decoration-primary-200 underline-offset-4 hover:decoration-primary-700">
                {label}
              </Link>
            ))}
          </div>
        </nav>
      </div>
      <CalinVideo id="brand" />
    </section>
  );
}
