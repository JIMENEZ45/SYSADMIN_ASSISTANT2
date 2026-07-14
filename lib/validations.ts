import { z } from 'zod'

export const rsvpSchema = z.object({
  token: z
    .string()
    .trim()
    .min(6, 'Token inválido')
    .max(64, 'Token inválido')
    .regex(/^[a-zA-Z0-9_-]+$/, 'Token inválido'),
  usedSeats: z
    .number()
    .int('La cantidad debe ser un número entero')
    .min(0, 'La cantidad no puede ser negativa'),
})

export const familyFormSchema = z.object({
  familyName: z
    .string()
    .trim()
    .min(2, 'El nombre debe tener al menos 2 caracteres')
    .max(100, 'El nombre es demasiado largo'),
  allocatedSeats: z
    .number({ message: 'Ingresa una cantidad válida' })
    .int('Debe ser un número entero')
    .min(1, 'Debe asignar al menos 1 cupo')
    .max(50, 'Máximo 50 cupos por familia'),
})

export const adminSeatsSchema = z.object({
  familyId: z.string().uuid(),
  usedSeats: z.number().int().min(0),
})

export type FamilyFormValues = z.infer<typeof familyFormSchema>
