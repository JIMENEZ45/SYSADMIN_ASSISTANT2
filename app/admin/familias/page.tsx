import { createAdminClient } from '@/lib/supabase/admin'
import type { Family } from '@/lib/types'
import { FamilyManager } from '@/components/admin/family-manager'

export default async function FamiliesPage() {
  const supabase = createAdminClient()
  const { data = [] } = await supabase.from('families').select('*').order('created_at', { ascending: false })
  return <div className="space-y-6"><div><h1 className="font-serif text-3xl">Familias</h1><p className="text-muted-foreground">Crea invitaciones, asigna cupos y consulta confirmaciones.</p></div><FamilyManager initialFamilies={data as Family[]} /></div>
}
