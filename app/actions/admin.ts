'use server'

import { revalidatePath } from 'next/cache'
import { customAlphabet } from 'nanoid'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { familyFormSchema, adminSeatsSchema } from '@/lib/validations'
import {
  buildAttendanceMessage,
  sendWhatsAppNotification,
} from '@/lib/whatsapp'
import type { Family } from '@/lib/types'

const generateToken = customAlphabet(
  '23456789abcdefghjkmnpqrstuvwxyz',
  12,
)

async function requireAdmin() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) throw new Error('No autorizado')
  return user
}

export async function createFamily(input: {
  familyName: string
  allocatedSeats: number
}): Promise<{ success: boolean; error?: string; family?: Family }> {
  try {
    await requireAdmin()
  } catch {
    return { success: false, error: 'No autorizado' }
  }

  const parsed = familyFormSchema.safeParse(input)
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? 'Datos inválidos',
    }
  }

  const supabase = createAdminClient()

  // Retry loop in the extremely unlikely case of a token collision
  for (let attempt = 0; attempt < 3; attempt++) {
    const token = generateToken()
    const { data, error } = await supabase
      .from('families')
      .insert({
        family_name: parsed.data.familyName,
        token,
        allocated_seats: parsed.data.allocatedSeats,
      })
      .select('*')
      .single<Family>()

    if (!error && data) {
      revalidatePath('/admin')
      revalidatePath('/admin/familias')
      return { success: true, family: data }
    }
    if (error && !error.message.includes('duplicate')) {
      return { success: false, error: 'No se pudo crear la familia.' }
    }
  }
  return { success: false, error: 'No se pudo generar un enlace único.' }
}

export async function updateFamily(input: {
  familyId: string
  familyName: string
  allocatedSeats: number
}): Promise<{ success: boolean; error?: string }> {
  try {
    await requireAdmin()
  } catch {
    return { success: false, error: 'No autorizado' }
  }

  const parsed = familyFormSchema.safeParse({
    familyName: input.familyName,
    allocatedSeats: input.allocatedSeats,
  })
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? 'Datos inválidos',
    }
  }

  const supabase = createAdminClient()

  const { data: family } = await supabase
    .from('families')
    .select('used_seats')
    .eq('id', input.familyId)
    .single()

  if (family && parsed.data.allocatedSeats < family.used_seats) {
    return {
      success: false,
      error: `No puedes asignar menos cupos que los asistentes ya confirmados (${family.used_seats}).`,
    }
  }

  const { error } = await supabase
    .from('families')
    .update({
      family_name: parsed.data.familyName,
      allocated_seats: parsed.data.allocatedSeats,
      updated_at: new Date().toISOString(),
    })
    .eq('id', input.familyId)

  if (error) return { success: false, error: 'No se pudo actualizar la familia.' }

  revalidatePath('/admin')
  revalidatePath('/admin/familias')
  return { success: true }
}

export async function deleteFamily(
  familyId: string,
): Promise<{ success: boolean; error?: string }> {
  try {
    await requireAdmin()
  } catch {
    return { success: false, error: 'No autorizado' }
  }

  const supabase = createAdminClient()
  const { error } = await supabase.from('families').delete().eq('id', familyId)
  if (error) return { success: false, error: 'No se pudo eliminar la familia.' }

  revalidatePath('/admin')
  revalidatePath('/admin/familias')
  return { success: true }
}

export async function regenerateToken(
  familyId: string,
): Promise<{ success: boolean; error?: string; token?: string }> {
  try {
    await requireAdmin()
  } catch {
    return { success: false, error: 'No autorizado' }
  }

  const supabase = createAdminClient()
  const token = generateToken()
  const { error } = await supabase
    .from('families')
    .update({ token, updated_at: new Date().toISOString() })
    .eq('id', familyId)

  if (error) return { success: false, error: 'No se pudo regenerar el enlace.' }

  revalidatePath('/admin/familias')
  return { success: true, token }
}

export async function adminUpdateAttendance(input: {
  familyId: string
  usedSeats: number
}): Promise<{ success: boolean; error?: string }> {
  try {
    await requireAdmin()
  } catch {
    return { success: false, error: 'No autorizado' }
  }

  const parsed = adminSeatsSchema.safeParse(input)
  if (!parsed.success) return { success: false, error: 'Datos inválidos' }

  const supabase = createAdminClient()

  const { data: family } = await supabase
    .from('families')
    .select('*')
    .eq('id', input.familyId)
    .single<Family>()

  if (!family) return { success: false, error: 'Familia no encontrada' }

  if (input.usedSeats > family.allocated_seats) {
    return {
      success: false,
      error: 'La cantidad supera los cupos asignados.',
    }
  }

  const newStatus = input.usedSeats > 0 ? 'confirmed' : 'declined'
  const now = new Date().toISOString()

  const { error } = await supabase
    .from('families')
    .update({
      used_seats: input.usedSeats,
      attendance_status: newStatus,
      responded_at: family.responded_at ?? now,
      last_updated_at: now,
      updated_at: now,
    })
    .eq('id', family.id)

  if (error) return { success: false, error: 'No se pudo actualizar.' }

  await supabase.from('attendance_history').insert({
    family_id: family.id,
    previous_used_seats: family.used_seats,
    new_used_seats: input.usedSeats,
    previous_status: family.attendance_status,
    new_status: newStatus,
    action_type: 'admin_updated',
  })

  revalidatePath('/admin')
  revalidatePath('/admin/familias')
  return { success: true }
}

export async function retryNotification(
  notificationId: string,
): Promise<{ success: boolean; error?: string }> {
  try {
    await requireAdmin()
  } catch {
    return { success: false, error: 'No autorizado' }
  }

  const supabase = createAdminClient()

  const { data: log } = await supabase
    .from('notification_logs')
    .select('*, families(family_name, allocated_seats, used_seats)')
    .eq('id', notificationId)
    .single()

  if (!log) return { success: false, error: 'Notificación no encontrada' }

  const fam = log.families as {
    family_name: string
    allocated_seats: number
    used_seats: number
  } | null

  const message = buildAttendanceMessage({
    eventType: log.event_type,
    familyName: fam?.family_name ?? 'Familia',
    allocatedSeats: fam?.allocated_seats ?? 0,
    newUsedSeats: fam?.used_seats ?? 0,
  })

  const result = await sendWhatsAppNotification(log.recipient_number, message)

  await supabase
    .from('notification_logs')
    .update(
      result.success
        ? {
            status: 'sent',
            provider_message_id: result.messageId ?? null,
            error_message: result.mocked ? 'Envío simulado (modo demo)' : null,
            attempt_count: log.attempt_count + 1,
            sent_at: new Date().toISOString(),
          }
        : {
            status: 'failed',
            error_message: result.error ?? 'Error desconocido',
            attempt_count: log.attempt_count + 1,
          },
    )
    .eq('id', notificationId)

  revalidatePath('/admin/notificaciones')
  return result.success
    ? { success: true }
    : { success: false, error: result.error }
}

export async function signOutAdmin() {
  const supabase = await createClient()
  await supabase.auth.signOut()
}
