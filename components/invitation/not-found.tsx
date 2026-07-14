import { HeartCrack } from 'lucide-react'
import { weddingConfig } from '@/lib/wedding-config'

export function InvitationNotFound() {
  return (
    <main className="flex min-h-svh items-center justify-center bg-background px-6">
      <div className="flex max-w-md flex-col items-center gap-5 rounded-2xl border border-gold-soft bg-card p-10 text-center shadow-sm">
        <div className="flex size-14 items-center justify-center rounded-full bg-accent text-terracotta">
          <HeartCrack className="size-7" aria-hidden="true" />
        </div>
        <h1 className="font-serif text-3xl font-medium italic text-foreground">
          Invitación no encontrada
        </h1>
        <p className="font-sans text-base leading-relaxed text-muted-foreground text-pretty">
          El enlace que estás utilizando no es válido o ya no se encuentra
          disponible. Por favor, comunícate con los novios para recibir ayuda.
        </p>
        <p className="font-serif text-xl font-medium italic text-terracotta">
          {weddingConfig.groomDisplayName} &amp; {weddingConfig.brideDisplayName}
        </p>
      </div>
    </main>
  )
}
