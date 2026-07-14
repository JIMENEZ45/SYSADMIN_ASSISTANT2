import type { Metadata } from 'next'
import { createAdminClient } from '@/lib/supabase/admin'
import { isRsvpOpen, weddingConfig } from '@/lib/wedding-config'
import { InvitationHero } from '@/components/invitation/hero'
import { Countdown } from '@/components/invitation/countdown'
import { EventDetails } from '@/components/invitation/event-details'
import { LocationSection } from '@/components/invitation/location-section'
import { RsvpSection } from '@/components/invitation/rsvp-section'
import { ScrollReveal } from '@/components/scroll-reveal'
import { InvitationNotFound } from '@/components/invitation/not-found'
import type { Family } from '@/lib/types'

export const metadata: Metadata = {
  title: `Invitación — ${weddingConfig.groomDisplayName} & ${weddingConfig.brideDisplayName}`,
  description: `Invitación al matrimonio de ${weddingConfig.groomFullName} y ${weddingConfig.brideFullName}. ${weddingConfig.weddingDateText}.`,
  robots: { index: false, follow: false },
}

const TOKEN_PATTERN = /^[a-zA-Z0-9_-]{6,64}$/

export default async function InvitationPage({
  params,
}: {
  params: Promise<{ token: string }>
}) {
  const { token } = await params

  if (!TOKEN_PATTERN.test(token)) {
    return <InvitationNotFound />
  }

  const supabase = createAdminClient()
  const { data: family } = await supabase
    .from('families')
    .select('*')
    .eq('token', token)
    .single<Family>()

  if (!family) {
    return <InvitationNotFound />
  }

  const deadlinePassed = !isRsvpOpen()

  return (
    <main className="bg-background">
      <InvitationHero />

      <div
        id="contenido-invitacion"
        className="mx-auto flex w-full max-w-4xl flex-col items-center gap-20 px-6 py-20 md:gap-28 md:py-28"
      >
        {/* Personalized greeting */}
        <ScrollReveal className="w-full">
          <section
            aria-labelledby="saludo-familia"
            className="flex flex-col items-center gap-4 text-center"
          >
            <span
              className="font-sans text-xs font-medium uppercase tracking-[0.35em] text-terracotta"
              aria-hidden="true"
            >
              Con mucho cariño para
            </span>
            <h2
              id="saludo-familia"
              className="font-serif text-4xl font-medium italic text-foreground text-balance md:text-5xl"
            >
              {family.family_name}
            </h2>
            <p className="max-w-xl font-sans text-base leading-relaxed text-muted-foreground text-pretty">
              Nos hace muy felices compartir este momento tan especial con
              ustedes.
            </p>
            <p className="rounded-full border border-gold/40 bg-gold-soft px-6 py-2.5 font-sans text-sm font-medium text-foreground">
              Esta invitación cuenta con {family.allocated_seats}{' '}
              {family.allocated_seats === 1 ? 'cupo' : 'cupos'}
            </p>
          </section>
        </ScrollReveal>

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

        <ScrollReveal className="flex w-full justify-center">
          <section aria-label="Confirmación de asistencia" className="flex w-full justify-center">
            <RsvpSection
              token={family.token}
              familyName={family.family_name}
              allocatedSeats={family.allocated_seats}
              usedSeats={family.used_seats}
              status={family.attendance_status}
              deadlinePassed={deadlinePassed}
            />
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
