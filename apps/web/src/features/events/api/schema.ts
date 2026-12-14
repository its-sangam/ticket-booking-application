import { z } from 'zod'

export const eventSchema = z.object({
  id: z.uuid(),
  code: z.string(),
  title: z.string(),
  eventDate: z.iso.datetime(),
  venue: z.string(),
  currency: z.string(),
  status: z.string(),
  startingPrice: z.number(),
})

export const ticketPriceSchema = z.object({
  id: z.uuid(),
  title: z.string(),
  abbreviation: z.string(),
  amount: z.number(),
  capacity: z.number(),
  available: z.number(),
})

export const eventDetailSchema = eventSchema.extend({
  description: z.string().nullable(),
  ticketPrices: z.array(ticketPriceSchema),
})

export const bookingHoldSchema = z.object({
  holdId: z.uuid(),
  expiresAt: z.iso.datetime(),
  currency: z.string(),
  totalAmount: z.number(),
})

export const availabilitySchema = z.array(z.object({
  tier: z.uuid(),
  title: z.string(),
  available: z.number(),
  canBook: z.boolean(),
}))

export const bookingConfirmationSchema = z.object({
  bookingId: z.uuid(),
  currency: z.string(),
  totalAmount: z.number(),
  paymentReference: z.string(),
})

export const eventsSchema = z.array(eventSchema)

export type EventSchemaT = z.infer<typeof eventSchema>
export type EventDetailSchemaT = z.infer<typeof eventDetailSchema>
export type BookingHoldSchemaT = z.infer<typeof bookingHoldSchema>