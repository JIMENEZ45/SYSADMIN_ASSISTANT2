'use client'

import { weddingConfig } from '@/lib/wedding-config'

export function InvitationHero() {
  const scrollToContent = () => {
    document
      .getElementById('contenido-invitacion')
      ?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <section className="relative flex min-h-svh w-full items-center justify-center overflow-hidden">
      <div className="absolute inset-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/proposal-hero.jpeg"
          alt="Propuesta de matrimonio en la playa al atardecer vista a través de un anillo"
          className="animate-slow-zoom h-full w-full object-cover"
        />
        <div
          className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/30 to-black/70"
          aria-hidden="true"
        />
      </div>

      <div className="relative z-10 flex flex-col items-center gap-6 px-6 py-20 text-center text-white">
        <p className="animate-fade-in font-sans text-sm font-light uppercase tracking-[0.4em] text-white/90 md:text-base">
          Nos casamos
        </p>

        <div className="animate-fade-up flex flex-col items-center gap-2">
          <h1 className="font-serif text-5xl font-medium italic leading-tight text-balance md:text-7xl lg:text-8xl">
            {weddingConfig.groomDisplayName}{' '}
            <span className="text-gold-soft">&amp;</span>{' '}
            {weddingConfig.brideDisplayName}
          </h1>
          <div
            className="mt-2 h-px w-24 bg-white/60 md:w-36"
            aria-hidden="true"
          />
        </div>

        <p
          className="animate-fade-up font-serif text-xl font-light md:text-2xl"
          style={{ animationDelay: '0.25s' }}
        >
          {weddingConfig.weddingDateText}
        </p>

        <p
          className="animate-fade-up max-w-md font-sans text-sm font-light leading-relaxed text-white/85 text-pretty md:max-w-lg md:text-base"
          style={{ animationDelay: '0.45s' }}
        >
          {weddingConfig.quote}
        </p>

        <button
          type="button"
          onClick={scrollToContent}
          className="animate-fade-up mt-4 rounded-full border border-white/70 bg-white/10 px-10 py-4 font-sans text-sm font-medium uppercase tracking-[0.25em] text-white backdrop-blur-sm transition-colors hover:bg-white/25 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          style={{ animationDelay: '0.65s' }}
        >
          Abrir invitación
        </button>
      </div>
    </section>
  )
}
