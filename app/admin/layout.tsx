import type { Metadata } from 'next'
import { AlertTriangle } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { isWhatsAppMockMode } from '@/lib/whatsapp'
import { AdminNav } from '@/components/admin/admin-nav'

export const metadata: Metadata = {
  title: 'Panel de administración | Elías & Kaddlyn',
  description: 'Gestión de invitaciones y confirmaciones de la boda.',
  robots: { index: false, follow: false },
}

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  // Unauthenticated: the login page renders without the admin chrome.
  if (!user) {
    return <>{children}</>
  }

  const mockMode = isWhatsAppMockMode()

  return (
    <div className="min-h-svh bg-background">
      <AdminNav />
      {mockMode && (
        <div className="border-b border-gold-soft bg-gold-soft/40">
          <div className="mx-auto flex max-w-6xl items-start gap-2 px-4 py-2.5 text-sm text-accent-foreground">
            <AlertTriangle className="mt-0.5 size-4 shrink-0 text-terracotta" aria-hidden="true" />
            <p>
              Modo demostración de WhatsApp activo: los envíos se simulan. Configura las
              credenciales de WhatsApp Cloud API y establece WHATSAPP_MOCK_MODE=false para
              enviar notificaciones reales.
            </p>
          </div>
        </div>
      )}
      <main className="mx-auto max-w-6xl px-4 py-6 md:py-8">{children}</main>
    </div>
  )
}
