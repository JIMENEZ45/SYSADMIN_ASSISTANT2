'use client'

import { useState, useTransition } from 'react'
import { Loader2, RefreshCw } from 'lucide-react'
import type { NotificationLog } from '@/lib/types'
import { retryNotification } from '@/app/actions/admin'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { maskNumber } from '@/lib/whatsapp-client'

export function NotificationList({ initialLogs }: { initialLogs: NotificationLog[] }) {
  const [logs, setLogs] = useState(initialLogs)
  const [message, setMessage] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  function retry(id: string) {
    startTransition(async () => {
      const result = await retryNotification(id)
      setMessage(result.success ? 'Notificación reenviada.' : result.error ?? 'Falló el reintento.')
      if (result.success) setLogs((current) => current.map((log) => log.id === id ? { ...log, status: 'sent', attempt_count: log.attempt_count + 1 } : log))
    })
  }

  return <div className="space-y-4">
    {message && <p className="rounded-md border bg-card px-4 py-3 text-sm">{message}</p>}
    <div className="overflow-x-auto rounded-lg border bg-card">
      <table className="w-full min-w-[820px] text-sm">
        <thead className="border-b bg-muted/40"><tr><th className="p-3 text-left">Familia</th><th className="p-3 text-left">Número</th><th className="p-3 text-left">Evento</th><th className="p-3 text-left">Estado</th><th className="p-3 text-left">Intentos</th><th className="p-3 text-left">Fecha</th><th className="p-3 text-left">Error</th><th className="p-3" /></tr></thead>
        <tbody>{logs.map((log) => <tr key={log.id} className="border-b last:border-0"><td className="p-3">{log.families?.family_name ?? 'Familia'}</td><td className="p-3">{maskNumber(log.recipient_number)}</td><td className="p-3">{log.event_type}</td><td className="p-3"><Badge variant="outline">{log.status}</Badge></td><td className="p-3">{log.attempt_count}</td><td className="p-3">{new Date(log.created_at).toLocaleString('es-CO')}</td><td className="max-w-xs p-3 text-xs text-muted-foreground">{log.error_message ?? '—'}</td><td className="p-3">{log.status === 'failed' && <Button size="sm" variant="outline" onClick={() => retry(log.id)} disabled={pending}>{pending ? <Loader2 className="size-4 animate-spin" /> : <RefreshCw className="size-4" />}Reintentar</Button>}</td></tr>)}</tbody>
      </table>
    </div>
    {logs.length === 0 && <p className="py-10 text-center text-muted-foreground">Todavía no hay notificaciones.</p>}
  </div>
}
