import { CalendarDays, Clock, MapPin, Shirt } from 'lucide-react'
import { weddingConfig } from '@/lib/wedding-config'

const details = [
  {
    icon: CalendarDays,
    label: 'Fecha',
    value: weddingConfig.weddingDateText,
  },
  {
    icon: Clock,
    label: 'Hora',
    value: weddingConfig.eventTime,
  },
  {
    icon: MapPin,
    label: 'Lugar',
    value: weddingConfig.venueName,
  },
  {
    icon: Shirt,
    label: 'Código de vestimenta',
    value: weddingConfig.dressCode,
  },
]

export function EventDetails() {
  return (
    <div className="flex flex-col items-center gap-8">
      <h2 className="font-serif text-3xl font-medium italic text-foreground md:text-4xl">
        Detalles del evento
      </h2>
      <div className="grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
        {details.map((detail) => (
          <div
            key={detail.label}
            className="flex items-start gap-4 rounded-xl border border-gold-soft bg-card p-5 shadow-sm"
          >
            <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-accent text-terracotta">
              <detail.icon className="size-5" aria-hidden="true" />
            </div>
            <div className="flex flex-col gap-1">
              <span className="font-sans text-xs font-medium uppercase tracking-widest text-muted-foreground">
                {detail.label}
              </span>
              <span className="font-serif text-lg font-medium text-foreground text-pretty">
                {detail.value}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
