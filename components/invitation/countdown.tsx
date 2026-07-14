'use client'

import { useEffect, useState } from 'react'
import { weddingConfig } from '@/lib/wedding-config'

interface TimeLeft {
  days: number
  hours: number
  minutes: number
  seconds: number
}

function getTimeLeft(): TimeLeft {
  const target = new Date(weddingConfig.weddingDateTime).getTime()
  const diff = Math.max(0, target - Date.now())
  return {
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor((diff % 86_400_000) / 3_600_000),
    minutes: Math.floor((diff % 3_600_000) / 60_000),
    seconds: Math.floor((diff % 60_000) / 1000),
  }
}

export function Countdown() {
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null)

  useEffect(() => {
    setTimeLeft(getTimeLeft())
    const interval = setInterval(() => setTimeLeft(getTimeLeft()), 1000)
    return () => clearInterval(interval)
  }, [])

  const units = [
    { label: 'Días', value: timeLeft?.days },
    { label: 'Horas', value: timeLeft?.hours },
    { label: 'Minutos', value: timeLeft?.minutes },
    { label: 'Segundos', value: timeLeft?.seconds },
  ]

  return (
    <div className="flex flex-col items-center gap-6">
      <h2 className="font-serif text-3xl font-medium italic text-foreground md:text-4xl">
        Faltan
      </h2>
      <div
        className="grid grid-cols-4 gap-3 md:gap-6"
        role="timer"
        aria-label="Cuenta regresiva para la boda"
      >
        {units.map((unit) => (
          <div
            key={unit.label}
            className="flex w-[4.5rem] flex-col items-center gap-1 rounded-xl border border-gold-soft bg-card px-2 py-4 shadow-sm md:w-24 md:py-6"
          >
            <span className="font-serif text-3xl font-semibold tabular-nums text-terracotta md:text-5xl">
              {unit.value ?? '—'}
            </span>
            <span className="font-sans text-[0.65rem] font-medium uppercase tracking-widest text-muted-foreground md:text-xs">
              {unit.label}
            </span>
          </div>
        ))}
      </div>
      <p className="font-sans text-sm text-muted-foreground">
        {weddingConfig.weddingDateText}
      </p>
    </div>
  )
}
