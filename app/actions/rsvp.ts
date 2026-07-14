'use server'

import { revalidatePath } from 'next/cache'
import { createAdminClient } from '@/lib/supabase/admin'
import { rsvpSchema } from '@/lib/validations'
import { isRsvpOpen } from '@/lib/wedding-config'
import {
  buildAttendanceMessage,
  getAdminNumbers,
  sendWhatsAppNotification,
} from '@/lib/whatsapp'
import type { Family, NotificationEventType } from '@/lib/types'

interface RsvpResult {
  success: boolean
  error?: string
  status?: 'confirmed' | 'declined'
  isUpdate?: boolean
}

export async function submitRsvp(input: {
  token: string
  usedSeats: number
}): Promise<RsvpResult> {
  // 1. Server-side validation with Zod
  const parsed = rsvpSchema.safeParse(input)
  if (!parsed.success) {
    return { success: false, error: 'Los datos enviados no son válidos.' }
  }
  const { token, usedSeats } = parsed.data

  // 2. Deadline check
  if (!isRsvpOpen()) {
    return {
      success: false,
      error:
        'El plazo para confirmar asistencia ha finalizado. Para realizar algún cambio, comunícate directamente con los novios.',
    }
  }

  const supabase = createAdminClient()

  // 3. Validate token exists
  const { data: family, error: familyError } = await supabase
    .from('families')
    .select('*')
    .eq('token', token)
    .single<Family>()

  if (familyError || !family) {
    return {
      success: false,
      error: 'La invitación no es válida o ya no se encuentra disponible.',
    }
  }

  // 4. Re-validate seat count against allocation
  if (family.allocated_seats <= 0 || usedSeats > family.allocated_seats) {
    return {
      success: false,
      error: 'La cantidad seleccionada supera los cupos asignados.',
    }
  }

  const isUpdate = family.attendance_status !== 'pending'
  const newStatus = usedSeats > 0 ? 'confirmed' : 'declined'
  const now = new Date().toISOString()

  // 5. Save the response FIRST (never revert if WhatsApp fails)
  const { error: updateError } = await supabase
    .from('families')
    .update({
      used_seats: usedSeats,
      attendance_status: newStatus,
      responded_at: family.responded_at ?? now,
      last_updated_at: now,
      updated_at: now,
    })
    .eq('id', family.id)

  if (updateError) {
    return {
      success: false,
      error: 'No pudimos guardar tu respuesta. Por favor, intenta nuevamente.',
    }
  }

  // 6. Record in history
  await supabase.from('attendance_history').insert({
    family_id: family.id,
    previous_used_seats: isUpdate ? family.used_seats : null,
    new_used_seats: usedSeats,
    previous_status: isUpdate ? family.attendance_status : null,
    new_status: newStatus,
    action_type: isUpdate ? 'updated' : 'created',
  })

  // 7. Notify admins via WhatsApp (failures never affect the family's response)
  const eventType: NotificationEventType = isUpdate
    ? 'updated'
    : newStatus === 'confirmed'
      ? 'confirmed'
      : 'declined'

  const message = buildAttendanceMessage({
    eventType,
    familyName: family.family_name,
    allocatedSeats: family.allocated_seats,
    newUsedSeats: usedSeats,
    previousUsedSeats: family.used_seats,
  })

  await dispatchNotifications(family.id, eventType, message)

  revalidatePath(`/invitacion/${token}`)
  revalidatePath('/admin')
  revalidatePath('/admin/familias')

  return { success: true, status: newStatus, isUpdate }
}

async function dispatchNotifications(
  familyId: string,
  eventType: NotificationEventType,
  message: string,
) {
  const supabase = createAdminClient()
  const numbers = getAdminNumbers()
  const recipients = numbers.length > 0 ? numbers : ['57XXXXXXXXXX']

  for (const number of recipients) {
    const { data: log } = await supabase
      .from('notification_logs')
      .insert({
        family_id: familyId,
        recipient_number: number,
        event_type: eventType,
        status: 'pending',
        attempt_count: 1,
      })
      .select('id')
      .single()

    try {
      const result = await sendWhatsAppNotification(number, message)
      await supabase
        .from('notification_logs')
        .update(
          result.success
            ? {
                status: 'sent',
                provider_message_id: result.messageId ?? null,
                error_message: result.mocked ? 'Envío simulado (modo demo)' : null,
                sent_at: new Date().toISOString(),
              }
            : {
                status: 'failed',
                error_message: result.error ?? 'Error desconocido',
              },
        )
        .eq('id', log?.id)
    } catch (err) {
      await supabase
        .from('notification_logs')
        .update({
          status: 'failed',
          error_message:
            err instanceof Error ? err.message : 'Error inesperado en el envío',
        })
        .eq('id', log?.id)
    }
  }
}
