import 'server-only'

import { weddingConfig } from '@/lib/wedding-config'
import type { NotificationEventType } from '@/lib/types'

interface SendResult {
  success: boolean
  messageId?: string
  error?: string
  mocked: boolean
}

export function isWhatsAppMockMode(): boolean {
  const mock = process.env.WHATSAPP_MOCK_MODE
  if (mock === 'true') return true
  if (mock === 'false') return false
  // Auto-fallback: if credentials are missing, work in demo mode
  return !process.env.WHATSAPP_ACCESS_TOKEN || !process.env.WHATSAPP_PHONE_NUMBER_ID
}

export function getAdminNumbers(): string[] {
  return [process.env.WHATSAPP_ADMIN_NUMBER_1, process.env.WHATSAPP_ADMIN_NUMBER_2]
    .filter((n): n is string => Boolean(n && n.trim()))
    .map((n) => n.replace(/[^\d]/g, ''))
    .filter((n) => n.length >= 10)
}

interface AttendanceMessageParams {
  eventType: NotificationEventType
  familyName: string
  allocatedSeats: number
  newUsedSeats: number
  previousUsedSeats?: number | null
}

export function buildAttendanceMessage({
  eventType,
  familyName,
  allocatedSeats,
  newUsedSeats,
  previousUsedSeats,
}: AttendanceMessageParams): string {
  const { groomDisplayName, brideDisplayName, weddingDateText } = weddingConfig
  const unused = allocatedSeats - newUsedSeats
  const footer = `Boda de ${groomDisplayName} y ${brideDisplayName}. Fecha: ${weddingDateText}.`

  if (eventType === 'updated') {
    return (
      `💍 Actualización de asistencia. ` +
      `Familia: ${familyName}. ` +
      `Respuesta anterior: ${previousUsedSeats ?? 0} asistentes. ` +
      `Nueva respuesta: ${newUsedSeats} asistentes. ` +
      `Cupos asignados: ${allocatedSeats}. ` +
      `Cupos no utilizados: ${unused}. ` +
      `Estado: ${newUsedSeats > 0 ? 'Confirmada' : 'No asistirán'}. ` +
      footer
    )
  }

  if (eventType === 'declined') {
    return (
      `💍 Respuesta de invitación. ` +
      `La ${familyName} informó que no podrá asistir. ` +
      `Cupos asignados: ${allocatedSeats}. ` +
      `Asistentes confirmados: 0. ` +
      `Estado: No asistirán. ` +
      footer
    )
  }

  return (
    `💍 Nueva confirmación de asistencia. ` +
    `Familia: ${familyName}. ` +
    `Estado: Confirmada. ` +
    `Cupos asignados: ${allocatedSeats}. ` +
    `Asistentes confirmados: ${newUsedSeats}. ` +
    `Cupos no utilizados: ${unused}. ` +
    `${footer} Confirmación registrada correctamente.`
  )
}

/**
 * Sends a WhatsApp text message via Meta's WhatsApp Cloud API.
 * In mock mode (WHATSAPP_MOCK_MODE=true or missing credentials) it simulates
 * the send and returns success without calling the API.
 *
 * NOTE: WhatsApp Cloud API may require approved templates to initiate
 * conversations outside a valid 24h customer service window. This helper
 * supports both plain text (within a window) and template messages.
 */
export async function sendWhatsAppNotification(
  recipientNumber: string,
  message: string,
  options?: { templateName?: string; templateLanguage?: string },
): Promise<SendResult> {
  if (isWhatsAppMockMode()) {
    console.log('[v0] WhatsApp MOCK send to', maskNumber(recipientNumber))
    return { success: true, messageId: `mock_${Date.now()}`, mocked: true }
  }

  const apiVersion = process.env.WHATSAPP_API_VERSION ?? 'v21.0'
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN

  const body = options?.templateName
    ? {
        messaging_product: 'whatsapp',
        to: recipientNumber,
        type: 'template',
        template: {
          name: options.templateName,
          language: { code: options.templateLanguage ?? 'es' },
          components: [
            {
              type: 'body',
              parameters: [{ type: 'text', text: message }],
            },
          ],
        },
      }
    : {
        messaging_product: 'whatsapp',
        to: recipientNumber,
        type: 'text',
        text: { body: message },
      }

  try {
    const res = await fetch(
      `https://graph.facebook.com/${apiVersion}/${phoneNumberId}/messages`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
      },
    )

    const data = await res.json()

    if (!res.ok) {
      const errMsg =
        data?.error?.message ?? `WhatsApp API error (HTTP ${res.status})`
      return { success: false, error: errMsg, mocked: false }
    }

    return {
      success: true,
      messageId: data?.messages?.[0]?.id,
      mocked: false,
    }
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : 'Error de red desconocido',
      mocked: false,
    }
  }
}

export function maskNumber(number: string): string {
  const digits = number.replace(/[^\d]/g, '')
  if (digits.length <= 6) return `${digits.slice(0, 2)}****`
  return `${digits.slice(0, 2)}${'*'.repeat(digits.length - 6)}${digits.slice(-4)}`
}
