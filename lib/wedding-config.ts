export const weddingConfig = {
  groomFullName: 'Elías Moisés Vásquez Cervantes',
  brideFullName: 'Kaddlyn Mileth Jiménez Caro',
  groomDisplayName: 'Elías',
  brideDisplayName: 'Kaddlyn',
  weddingDate: '2026-11-15',
  weddingDateTime: '2026-11-15T16:00:00-05:00',
  weddingDateText: '15 de noviembre de 2026',
  eventTime: 'Pendiente por confirmar',
  venueName: 'Pendiente por confirmar',
  address: 'Dirección pendiente por confirmar',
  googleMapsUrl: process.env.NEXT_PUBLIC_GOOGLE_MAPS_URL ?? '',
  dressCode: 'Pendiente por confirmar',
  // Ceremony / reception — if both are the same place, only one is shown
  ceremony: {
    venueName: 'Pendiente por confirmar',
    address: 'Dirección pendiente por confirmar',
    googleMapsUrl: process.env.NEXT_PUBLIC_GOOGLE_MAPS_URL ?? '',
  },
  reception: null as null | {
    venueName: string
    address: string
    googleMapsUrl: string
  },
  quote:
    'Hay momentos en la vida que son especiales por sí solos, pero compartirlos con las personas que amamos los hace inolvidables.',
} as const

export function getRsvpDeadline(): Date {
  const raw = process.env.NEXT_PUBLIC_RSVP_DEADLINE ?? '2026-10-31T23:59:59'
  const d = new Date(raw)
  return Number.isNaN(d.getTime()) ? new Date('2026-10-31T23:59:59') : d
}

export function isRsvpOpen(now: Date = new Date()): boolean {
  return now.getTime() <= getRsvpDeadline().getTime()
}
