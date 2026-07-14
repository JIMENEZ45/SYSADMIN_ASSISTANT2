import { createAdminClient } from '@/lib/supabase/admin'
import type { NotificationLog } from '@/lib/types'
import { NotificationList } from '@/components/admin/notification-list'

export default async function NotificationsPage() {
  const supabase = createAdminClient()
  const { data = [] } = await supabase.from('notification_logs').select('*, families(family_name)').order('created_at', { ascending: false }).limit(300)
  return <div className="space-y-6"><div><h1 className="font-serif text-3xl">Notificaciones</h1><p className="text-muted-foreground">Historial de mensajes enviados a los dos administradores.</p></div><NotificationList initialLogs={data as NotificationLog[]} /></div>
}
