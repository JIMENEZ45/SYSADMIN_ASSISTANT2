'use client'

import { useMemo, useState, useTransition } from 'react'
import { Copy, ExternalLink, Loader2, MessageCircle, Pencil, Plus, RefreshCw, Trash2 } from 'lucide-react'
import type { Family } from '@/lib/types'
import { STATUS_LABELS } from '@/lib/types'
import { createFamily, deleteFamily, regenerateToken, updateFamily, adminUpdateAttendance } from '@/app/actions/admin'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export function FamilyManager({ initialFamilies }: { initialFamilies: Family[] }) {
  const [families, setFamilies] = useState(initialFamilies)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('all')
  const [name, setName] = useState('')
  const [seats, setSeats] = useState(1)
  const [message, setMessage] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()

  const filtered = useMemo(() => families.filter((f) => {
    const matchesName = f.family_name.toLowerCase().includes(search.toLowerCase())
    const matchesStatus = status === 'all' || f.attendance_status === status
    return matchesName && matchesStatus
  }), [families, search, status])

  function invitationUrl(token: string) {
    return `${window.location.origin}/invitacion/${token}`
  }

  function handleCreate(e: React.FormEvent) {
    e.preventDefault()
    setMessage(null)
    startTransition(async () => {
      const result = await createFamily({ familyName: name, allocatedSeats: seats })
      if (!result.success || !result.family) return setMessage(result.error ?? 'No se pudo crear la familia.')
      setFamilies((current) => [result.family!, ...current])
      setName('')
      setSeats(1)
      setMessage('Familia creada correctamente.')
    })
  }

  function editFamily(family: Family) {
    const familyName = prompt('Nombre de la familia', family.family_name)?.trim()
    if (!familyName) return
    const rawSeats = prompt('Cantidad de cupos', String(family.allocated_seats))
    if (!rawSeats) return
    const allocatedSeats = Number(rawSeats)
    startTransition(async () => {
      const result = await updateFamily({ familyId: family.id, familyName, allocatedSeats })
      if (!result.success) return setMessage(result.error ?? 'No se pudo actualizar.')
      setFamilies((current) => current.map((item) => item.id === family.id ? { ...item, family_name: familyName, allocated_seats: allocatedSeats } : item))
      setMessage('Familia actualizada.')
    })
  }

  function editAttendance(family: Family) {
    const raw = prompt(`Asistentes confirmados (0 a ${family.allocated_seats})`, String(family.used_seats))
    if (raw === null) return
    const usedSeats = Number(raw)
    startTransition(async () => {
      const result = await adminUpdateAttendance({ familyId: family.id, usedSeats })
      if (!result.success) return setMessage(result.error ?? 'No se pudo actualizar la asistencia.')
      setFamilies((current) => current.map((item) => item.id === family.id ? { ...item, used_seats: usedSeats, attendance_status: usedSeats > 0 ? 'confirmed' : 'declined' } : item))
      setMessage('Asistencia actualizada.')
    })
  }

  function removeFamily(family: Family) {
    if (!confirm(`¿Eliminar ${family.family_name}? Esta acción no se puede deshacer.`)) return
    startTransition(async () => {
      const result = await deleteFamily(family.id)
      if (!result.success) return setMessage(result.error ?? 'No se pudo eliminar.')
      setFamilies((current) => current.filter((item) => item.id !== family.id))
      setMessage('Familia eliminada.')
    })
  }

  function refreshToken(family: Family) {
    if (!confirm('El enlace anterior dejará de funcionar. ¿Continuar?')) return
    startTransition(async () => {
      const result = await regenerateToken(family.id)
      if (!result.success || !result.token) return setMessage(result.error ?? 'No se pudo regenerar.')
      setFamilies((current) => current.map((item) => item.id === family.id ? { ...item, token: result.token! } : item))
      setMessage('Enlace regenerado correctamente.')
    })
  }

  async function copyLink(token: string) {
    await navigator.clipboard.writeText(invitationUrl(token))
    setMessage('Enlace copiado.')
  }

  function shareWhatsApp(family: Family) {
    const text = `Hola, ${family.family_name} 💍\n\nCon mucha alegría queremos invitarlos a celebrar nuestro matrimonio.\n\nEsta invitación cuenta con ${family.allocated_seats} cupos.\n\nConfirmen su asistencia aquí:\n${invitationUrl(family.token)}\n\nCon cariño, Elías y Kaddlyn.`
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer')
  }

  return <div className="space-y-6">
    <Card>
      <CardHeader><CardTitle>Nueva familia</CardTitle></CardHeader>
      <CardContent>
        <form onSubmit={handleCreate} className="grid gap-4 md:grid-cols-[1fr_160px_auto] md:items-end">
          <div className="space-y-2"><Label htmlFor="family-name">Nombre de la familia</Label><Input id="family-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Familia Rodríguez" required minLength={2} /></div>
          <div className="space-y-2"><Label htmlFor="seats">Cantidad de cupos</Label><Input id="seats" type="number" min={1} max={50} value={seats} onChange={(e) => setSeats(Number(e.target.value))} required /></div>
          <Button type="submit" disabled={pending}>{pending ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />}Crear familia</Button>
        </form>
      </CardContent>
    </Card>

    {message && <p className="rounded-md border bg-card px-4 py-3 text-sm">{message}</p>}

    <div className="grid gap-3 sm:grid-cols-[1fr_220px]">
      <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar familia..." />
      <select className="h-10 rounded-md border bg-background px-3 text-sm" value={status} onChange={(e) => setStatus(e.target.value)}>
        <option value="all">Todos los estados</option><option value="pending">Pendientes</option><option value="confirmed">Confirmadas</option><option value="declined">No asistirán</option>
      </select>
    </div>

    <div className="grid gap-4">
      {filtered.map((family) => <Card key={family.id}>
        <CardContent className="grid gap-4 p-5 lg:grid-cols-[1.2fr_.7fr_.7fr_.8fr_auto] lg:items-center">
          <div><p className="font-medium">{family.family_name}</p><p className="text-xs text-muted-foreground break-all">{family.token}</p></div>
          <div><p className="text-xs text-muted-foreground">Cupos</p><p>{family.used_seats} / {family.allocated_seats}</p></div>
          <Badge variant="outline">{STATUS_LABELS[family.attendance_status]}</Badge>
          <p className="text-sm text-muted-foreground">Sin usar: {family.allocated_seats - family.used_seats}</p>
          <div className="flex flex-wrap gap-1">
            <Button size="icon" variant="ghost" title="Copiar enlace" onClick={() => copyLink(family.token)}><Copy className="size-4" /></Button>
            <Button size="icon" variant="ghost" title="Abrir invitación" onClick={() => window.open(invitationUrl(family.token), '_blank')}><ExternalLink className="size-4" /></Button>
            <Button size="icon" variant="ghost" title="Compartir por WhatsApp" onClick={() => shareWhatsApp(family)}><MessageCircle className="size-4" /></Button>
            <Button size="icon" variant="ghost" title="Editar familia" onClick={() => editFamily(family)}><Pencil className="size-4" /></Button>
            <Button size="icon" variant="ghost" title="Editar asistencia" onClick={() => editAttendance(family)}><span className="text-xs font-bold">RSVP</span></Button>
            <Button size="icon" variant="ghost" title="Regenerar enlace" onClick={() => refreshToken(family)}><RefreshCw className="size-4" /></Button>
            <Button size="icon" variant="ghost" title="Eliminar" onClick={() => removeFamily(family)}><Trash2 className="size-4 text-destructive" /></Button>
          </div>
        </CardContent>
      </Card>)}
      {filtered.length === 0 && <p className="py-10 text-center text-muted-foreground">No hay familias que coincidan con los filtros.</p>}
    </div>
  </div>
}
