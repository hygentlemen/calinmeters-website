'use client';

import { useState } from 'react';
import { QuoteLink } from '@/components/catalog/QuoteLink';
import Image from '@/components/StaticImage';

const slides = [
  {
    image: '/images/banners/banner-product-mobile.webp',
    alt: 'CalinMeters prepaid electricity, water and gas meter products',
  },
  {
    image: '/images/banners/banner-field.jpg',
    alt: 'Metering products installed for field applications',
  },
  {
    image: '/images/banners/banner-factory.jpg',
    alt: 'CalinMeters manufacturing facility',
  },
];

export default function BannerCarousel() {
  const [current, setCurrent] = useState(0);
  const [visited, setVisited] = useState([0]);
  function goTo(i: number) {
    setVisited((previous) => previous.includes(i) ? previous : [...previous, i]);
    setCurrent(i);
  }

  return (
    <section id="home" aria-label="CalinMeters product overview" className="bg-white">
      <div className="mx-auto grid max-w-7xl items-center gap-3 px-4 pt-7 sm:px-6 md:grid-cols-2 md:gap-8 md:py-10 lg:px-8">
        <div>
          <h1 className="text-balance text-3xl font-bold leading-tight tracking-tight text-slate-950 sm:text-4xl lg:text-5xl xl:text-6xl">
            STS Prepaid Electricity, Water and Gas Meters
          </h1>
          <p className="mt-4 max-w-xl text-base leading-7 text-slate-600 lg:text-lg lg:leading-8">
            Choose meters, customer keypads and connectivity for your utility, mini-grid or property. Send your country, connection count and payment setup for a project quote.
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 lg:mt-7">
            <QuoteLink context="home_hero" topic="Prepaid metering project" label="Request a project quote"
              className="inline-flex min-h-12 items-center rounded-lg bg-primary-700 px-4 text-sm font-semibold text-white transition hover:bg-primary-800 lg:text-base" />
            <a href="#products" className="inline-flex min-h-12 items-center text-sm font-semibold text-primary-800 underline underline-offset-4 lg:text-base">Compare meters</a>
          </div>
        </div>
        <div className="relative h-72 overflow-hidden sm:h-96 lg:h-[450px] xl:h-[505px]" aria-label="Product and factory photographs">
          {/* Slides */}
          {slides.map((slide, i) => (
            <div
              key={slide.image}
              aria-hidden={i !== current}
              className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
                i === current ? 'opacity-100 z-10' : 'opacity-0 z-0'
              }`}
            >
              {visited.includes(i) && (
                <div className="absolute inset-x-0 bottom-14 top-0">
                  <Image
                    src={slide.image}
                    alt={slide.alt}
                    fill
                    priority={i === 0}
                    loading="eager"
                    sizes="(min-width: 1280px) 560px, (min-width: 768px) 46vw, 90vw"
                    className={i === 0 ? 'object-contain' : 'rounded-xl object-cover'}
                  />
                </div>
              )}
            </div>
          ))}

          {/* Arrow buttons */}
          <button
            type="button"
            onClick={() => goTo((current + slides.length - 1) % slides.length)}
            className="absolute bottom-2 left-4 z-20 bg-slate-100 hover:bg-slate-200 text-slate-800 w-11 h-11 rounded-full flex items-center justify-center transition"
            aria-label="Previous slide"
          >
            <svg aria-hidden="true" className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <button
            type="button"
            onClick={() => goTo((current + 1) % slides.length)}
            className="absolute bottom-2 right-4 z-20 bg-slate-100 hover:bg-slate-200 text-slate-800 w-11 h-11 rounded-full flex items-center justify-center transition"
            aria-label="Next slide"
          >
            <svg aria-hidden="true" className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>

          {/* Dots */}
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 z-20 flex gap-2">
            {slides.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => goTo(i)}
                className="group flex h-11 w-11 items-center justify-center rounded-full"
                aria-label={`Go to slide ${i + 1}`}
                aria-current={i === current ? 'true' : undefined}
              >
                <span
                  aria-hidden="true"
                  className={`h-3 w-3 rounded-full transition-all ${
                    i === current ? 'scale-110 bg-primary-700 ring-2 ring-white' : 'bg-slate-500/60 ring-1 ring-white group-hover:bg-slate-700'
                  }`}
                />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
