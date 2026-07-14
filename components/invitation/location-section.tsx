import { MapPin, ExternalLink } from 'lucide-react'
import { weddingConfig } from '@/lib/wedding-config'

interface LocationCardProps {
  title: string
  venueName: string
  address: string
  mapsUrl: string
}

function LocationCard({ title, venueName, address, mapsUrl }: LocationCardProps) {
  const hasUrl = Boolean(mapsUrl)

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-4 rounded-2xl border border-gold-soft bg-card p-8 text-center shadow-sm">
      <div className="flex size-14 items-center justify-center rounded-full bg-accent text-terracotta">
        <MapPin className="size-7" aria-hidden="true" />
      </div>
      <div className="flex flex-col gap-1">
        <span className="font-sans text-xs font-medium uppercase tracking-widest text-muted-foreground">
          {title}
        </span>
        <h3 className="font-serif text-2xl font-medium text-foreground text-balance">
          {venueName}
        </h3>
        {hasUrl ? (
          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-sans text-sm leading-relaxed text-muted-foreground underline-offset-4 hover:underline"
          >
            {address}
          </a>
        ) : (
          <p className="font-sans text-sm leading-relaxed text-muted-foreground text-pretty">
            {address}
          </p>
        )}
        <p className="mt-1 font-sans text-sm text-muted-foreground">
          Hora: {weddingConfig.eventTime}
        </p>
      </div>
      {hasUrl && (
        <a
          href={mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3.5 font-sans text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          Ver ubicación en Google Maps
          <ExternalLink className="size-4" aria-hidden="true" />
        </a>
      )}
    </div>
  )
}

export function LocationSection() {
  const { ceremony, reception } = weddingConfig
  const sameVenue =
    !reception ||
    (reception.venueName === ceremony.venueName &&
      reception.address === ceremony.address)

  return (
    <div className="flex flex-col items-center gap-8">
      <h2 className="font-serif text-3xl font-medium italic text-foreground md:text-4xl">
        Lugar de la celebración
      </h2>
      <div className="flex w-full flex-col items-center gap-6 md:flex-row md:justify-center">
        {sameVenue ? (
          <LocationCard
            title="Ceremonia y recepción"
            venueName={ceremony.venueName}
            address={ceremony.address}
            mapsUrl={ceremony.googleMapsUrl}
          />
        ) : (
          <>
            <LocationCard
              title="Ceremonia"
              venueName={ceremony.venueName}
              address={ceremony.address}
              mapsUrl={ceremony.googleMapsUrl}
            />
            <LocationCard
              title="Recepción"
              venueName={reception!.venueName}
              address={reception!.address}
              mapsUrl={reception!.googleMapsUrl}
            />
          </>
        )}
      </div>
    </div>
  )
}
