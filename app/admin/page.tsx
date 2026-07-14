import { createAdminClient } from '@/lib/supabase/admin'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import type { Family } from '@/lib/types'

export default async function AdminDashboardPage() {
  const supabase = createAdminClient()
  const { data = [] } = await supabase.from('families').select('*').order('created_at', { ascending: false })
  const families = data as Family[]
  const confirmed = families.filter((f) => f.attendance_status === 'confirmed').length
  const declined = families.filter((f) => f.attendance_status === 'declined').length
  const pending = families.filter((f) => f.attendance_status === 'pending').length
  const allocated = families.reduce((sum, f) => sum + f.allocated_seats, 0)
  const attending = families.reduce((sum, f) => sum + f.used_seats, 0)
  const responseRate = families.length ? Math.round(((confirmed + declined) / families.length) * 100) : 0
  const cards = [
    ['Familias registradas', families.length], ['Confirmadas', confirmed], ['No asistirán', declined], ['Pendientes', pending], ['Cupos asignados', allocated], ['Asistentes confirmados', attending], ['Cupos no utilizados', allocated - attending], ['Porcentaje de respuesta', `${responseRate}%`],
  ]
  return <div className="space-y-6"><div><h1 className="font-serif text-3xl">Resumen</h1><p className="text-muted-foreground">Estado general de las invitaciones.</p></div><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{cards.map(([label, value]) => <Card key={String(label)}><CardHeader className="pb-2"><CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle></CardHeader><CardContent><p className="text-3xl font-semibold">{value}</p></CardContent></Card>)}</div><Card><CardHeader><CardTitle>Respuestas recibidas</CardTitle></CardHeader><CardContent><div className="h-3 overflow-hidden rounded-full bg-muted"><div className="h-full bg-primary transition-all" style={{ width: `${responseRate}%` }} /></div><p className="mt-2 text-sm text-muted-foreground">{responseRate}% de las familias ya respondieron.</p></CardContent></Card></div>
}
