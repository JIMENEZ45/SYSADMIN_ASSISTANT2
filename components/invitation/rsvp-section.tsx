'use client'

import { useState, useTransition } from 'react'
import { CheckCircle2, HeartHandshake, Loader2, PencilLine } from 'lucide-react'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { submitRsvp } from '@/app/actions/rsvp'
import { STATUS_LABELS, type AttendanceStatus } from '@/lib/types'

interface RsvpSectionProps {
  token: string
  familyName: string
  allocatedSeats: number
  usedSeats: number
  status: AttendanceStatus
  deadlinePassed: boolean
}

type Step = 'view' | 'select' | 'summary' | 'done'

export function RsvpSection({
  token,
  familyName,
  allocatedSeats,
  usedSeats,
  status,
  deadlinePassed,
}: RsvpSectionProps) {
  const hasResponded = status !== 'pending'
  const [step, setStep] = useState<Step>(hasResponded ? 'view' : 'select')
  const [selected, setSelected] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<{
    status: 'confirmed' | 'declined'
    isUpdate: boolean
    seats: number
  } | null>(null)
  const [isPending, startTransition] = useTransition()

  const options = Array.from({ length: allocatedSeats + 1 }, (_, i) => i)

  const optionLabel = (n: number) => {
    if (n === 0) return 'No podremos asistir'
    if (n === 1) return 'Asistirá 1 persona'
    return `Asistirán ${n} personas`
  }

  const handleConfirm = () => {
    if (selected === null) return
    setError(null)
    startTransition(async () => {
      const res = await submitRsvp({ token, usedSeats: selected })
      if (res.success && res.status) {
        setResult({
          status: res.status,
          isUpdate: res.isUpdate ?? false,
          seats: selected,
        })
        setStep('done')
      } else {
        setError(res.error ?? 'Ocurrió un error. Intenta nuevamente.')
        setStep('select')
      }
    })
  }

  const statusBadge = (s: AttendanceStatus) => (
    <Badge
      className={
        s === 'confirmed'
          ? 'bg-success/15 text-success border-success/30'
          : s === 'declined'
            ? 'bg-muted text-muted-foreground border-border'
            : 'bg-gold-soft text-foreground border-gold/40'
      }
      variant="outline"
    >
      {STATUS_LABELS[s]}
    </Badge>
  )

  // ---- Final thank-you screen after saving ----
  if (step === 'done' && result) {
    return (
      <SectionShell>
        <div className="flex flex-col items-center gap-4 text-center">
          <CheckCircle2 className="size-12 text-success" aria-hidden="true" />
          <h3 className="font-serif text-2xl font-medium text-foreground text-balance">
            {result.status === 'confirmed'
              ? '¡Gracias por confirmar!'
              : 'Gracias por informarnos'}
          </h3>
          <p className="max-w-md font-sans text-base leading-relaxed text-muted-foreground text-pretty">
            {result.status === 'confirmed'
              ? 'Nos alegra mucho saber que podrán acompañarnos en este día tan especial.'
              : 'Aunque no puedan acompañarnos, agradecemos mucho que formen parte de nuestras vidas.'}
          </p>
          <p className="font-sans text-sm text-muted-foreground">
            Respuesta registrada: {optionLabel(result.seats)}
          </p>
        </div>
      </SectionShell>
    )
  }

  // ---- Existing confirmation view ----
  if (step === 'view') {
    return (
      <SectionShell>
        <div className="flex flex-col items-center gap-5 text-center">
          <h3 className="font-serif text-2xl font-medium text-foreground">
            Tu confirmación actual
          </h3>
          <div className="grid w-full max-w-sm grid-cols-2 gap-3 text-left">
            <SummaryRow label="Cupos asignados" value={String(allocatedSeats)} />
            <SummaryRow label="Asistentes confirmados" value={String(usedSeats)} />
            <SummaryRow
              label="Cupos no utilizados"
              value={String(allocatedSeats - usedSeats)}
            />
            <div className="flex flex-col gap-1 rounded-lg bg-secondary p-3">
              <span className="font-sans text-xs uppercase tracking-wider text-muted-foreground">
                Estado
              </span>
              {statusBadge(status)}
            </div>
          </div>

          {deadlinePassed ? (
            <p className="max-w-md rounded-lg bg-accent p-4 font-sans text-sm leading-relaxed text-accent-foreground text-pretty">
              El plazo para confirmar asistencia ha finalizado. Para realizar
              algún cambio, comunícate directamente con los novios.
            </p>
          ) : (
            <button
              type="button"
              onClick={() => {
                setSelected(null)
                setStep('select')
              }}
              className="inline-flex items-center gap-2 rounded-full border border-primary px-7 py-3.5 font-sans text-sm font-medium text-primary transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <PencilLine className="size-4" aria-hidden="true" />
              Modificar confirmación
            </button>
          )}
        </div>
      </SectionShell>
    )
  }

  // ---- Deadline passed and never responded ----
  if (deadlinePassed) {
    return (
      <SectionShell>
        <div className="flex flex-col items-center gap-4 text-center">
          <h3 className="font-serif text-2xl font-medium text-foreground">
            Confirma tu asistencia
          </h3>
          <p className="max-w-md rounded-lg bg-accent p-4 font-sans text-sm leading-relaxed text-accent-foreground text-pretty">
            El plazo para confirmar asistencia ha finalizado. Para realizar
            algún cambio, comunícate directamente con los novios.
          </p>
        </div>
      </SectionShell>
    )
  }

  // ---- Summary / confirmation step ----
  if (step === 'summary' && selected !== null) {
    const isUpdate = hasResponded
    return (
      <SectionShell>
        <div className="flex flex-col items-center gap-5 text-center">
          <HeartHandshake className="size-10 text-terracotta" aria-hidden="true" />
          <h3 className="font-serif text-2xl font-medium text-foreground">
            Resumen de tu respuesta
          </h3>
          <div className="grid w-full max-w-sm grid-cols-2 gap-3 text-left">
            <SummaryRow label="Familia" value={familyName} />
            <SummaryRow label="Cupos asignados" value={String(allocatedSeats)} />
            <SummaryRow label="Asistirán" value={String(selected)} />
            <SummaryRow
              label="Cupos no utilizados"
              value={String(allocatedSeats - selected)}
            />
          </div>
          <p className="font-sans text-base font-medium text-foreground">
            {isUpdate
              ? `¿Deseas actualizar tu respuesta de ${usedSeats} ${usedSeats === 1 ? 'asistente' : 'asistentes'} a ${selected} ${selected === 1 ? 'asistente' : 'asistentes'}?`
              : '¿Desean guardar esta respuesta?'}
          </p>
          {error && (
            <p role="alert" className="font-sans text-sm text-destructive">
              {error}
            </p>
          )}
          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={handleConfirm}
              disabled={isPending}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-9 py-4 font-sans text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              {isPending && (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              )}
              Sí, confirmar
            </button>
            <button
              type="button"
              onClick={() => setStep('select')}
              disabled={isPending}
              className="rounded-full border border-border px-9 py-4 font-sans text-sm font-medium text-foreground transition-colors hover:bg-secondary disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              Volver
            </button>
          </div>
        </div>
      </SectionShell>
    )
  }

  // ---- Selection step ----
  return (
    <SectionShell>
      <div className="flex flex-col items-center gap-6">
        <div className="flex flex-col items-center gap-2 text-center">
          <h3 className="font-serif text-2xl font-medium text-foreground md:text-3xl">
            Confirma tu asistencia
          </h3>
          <p className="font-sans text-sm leading-relaxed text-muted-foreground">
            Esta invitación cuenta con {allocatedSeats}{' '}
            {allocatedSeats === 1 ? 'cupo' : 'cupos'}. Selecciona cuántos
            utilizarán.
          </p>
        </div>

        <RadioGroup
          value={selected !== null ? String(selected) : undefined}
          onValueChange={(v) => {
            setSelected(Number(v))
            setError(null)
          }}
          className="w-full max-w-sm gap-3"
          aria-label="Cantidad de asistentes"
        >
          {options.map((n) => (
            <Label
              key={n}
              htmlFor={`seats-${n}`}
              className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 font-sans text-base transition-colors ${
                selected === n
                  ? 'border-primary bg-accent'
                  : 'border-border bg-card hover:bg-secondary'
              }`}
            >
              <RadioGroupItem value={String(n)} id={`seats-${n}`} />
              {optionLabel(n)}
            </Label>
          ))}
        </RadioGroup>

        {error && (
          <p role="alert" className="font-sans text-sm text-destructive">
            {error}
          </p>
        )}

        <div className="flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={() => selected !== null && setStep('summary')}
            disabled={selected === null}
            className="rounded-full bg-primary px-10 py-4 font-sans text-sm font-medium uppercase tracking-widest text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Confirmar asistencia
          </button>
          {hasResponded && (
            <button
              type="button"
              onClick={() => setStep('view')}
              className="font-sans text-sm text-muted-foreground underline-offset-4 hover:underline"
            >
              Volver a mi confirmación
            </button>
          )}
        </div>
      </div>
    </SectionShell>
  )
}

function SectionShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="w-full max-w-lg rounded-2xl border border-gold-soft bg-card p-8 shadow-sm md:p-10">
      {children}
    </div>
  )
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-lg bg-secondary p-3">
      <span className="font-sans text-xs uppercase tracking-wider text-muted-foreground">
        {label}
      </span>
      <span className="font-sans text-base font-medium text-foreground">
        {value}
      </span>
    </div>
  )
}
