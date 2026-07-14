import { InvitationHero } from '@/components/invitation/hero'
import { Countdown } from '@/components/invitation/countdown'
import { EventDetails } from '@/components/invitation/event-details'
import { LocationSection } from '@/components/invitation/location-section'
import { ScrollReveal } from '@/components/scroll-reveal'
import { weddingConfig } from '@/lib/wedding-config'

export default function HomePage() {
  return (
    <main className="bg-background">
      <InvitationHero />

      <div
        id="contenido-invitacion"
        className="mx-auto flex w-full max-w-4xl flex-col items-center gap-20 px-6 py-20 md:gap-28 md:py-28"
      >
        <ScrollReveal className="w-full">
          <section aria-label="Cuenta regresiva">
            <Countdown />
          </section>
        </ScrollReveal>

        <ScrollReveal className="w-full">
          <section aria-label="Detalles del evento">
            <EventDetails />
          </section>
        </ScrollReveal>

        <ScrollReveal className="w-full">
          <section aria-label="Lugar de la celebración">
            <LocationSection />
          </section>
        </ScrollReveal>

        <ScrollReveal className="w-full">
          <section className="flex flex-col items-center gap-3 rounded-2xl border border-gold-soft bg-card p-8 text-center shadow-sm md:p-10">
            <h2 className="font-serif text-2xl font-medium italic text-foreground">
              ¿Recibiste una invitación?
            </h2>
            <p className="max-w-md font-sans text-base leading-relaxed text-muted-foreground text-pretty">
              Cada familia cuenta con un enlace personal y privado para
              confirmar su asistencia. Revisa el mensaje que recibiste de los
              novios y abre tu enlace único.
            </p>
          </section>
        </ScrollReveal>

        <footer className="flex flex-col items-center gap-2 text-center">
          <p className="font-serif text-2xl font-medium italic text-terracotta">
            {weddingConfig.groomDisplayName} &amp;{' '}
            {weddingConfig.brideDisplayName}
          </p>
          <p className="font-sans text-sm text-muted-foreground">
            {weddingConfig.weddingDateText}
          </p>
        </footer>
      </div>
    </main>
  )
}
