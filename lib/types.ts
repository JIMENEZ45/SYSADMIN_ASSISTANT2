export type AttendanceStatus = 'pending' | 'confirmed' | 'declined'
export type ActionType = 'created' | 'updated' | 'admin_updated'
export type NotificationEventType = 'confirmed' | 'declined' | 'updated'
export type NotificationStatus = 'pending' | 'sent' | 'failed'

export interface Family {
  id: string
  family_name: string
  token: string
  allocated_seats: number
  used_seats: number
  attendance_status: AttendanceStatus
  responded_at: string | null
  last_updated_at: string | null
  created_at: string
  updated_at: string
}

export interface AttendanceHistoryEntry {
  id: string
  family_id: string
  previous_used_seats: number | null
  new_used_seats: number
  previous_status: string | null
  new_status: string
  action_type: ActionType
  created_at: string
}

export interface NotificationLog {
  id: string
  family_id: string
  recipient_number: string
  event_type: NotificationEventType
  status: NotificationStatus
  provider_message_id: string | null
  error_message: string | null
  attempt_count: number
  created_at: string
  sent_at: string | null
  families?: { family_name: string } | null
}

export const STATUS_LABELS: Record<AttendanceStatus, string> = {
  pending: 'Pendiente',
  confirmed: 'Confirmada',
  declined: 'No asistirán',
}
