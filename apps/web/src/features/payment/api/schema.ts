import { z } from 'zod'

export const paymentResultSchema = z.object({
  settled: z.boolean(),
  eventId: z.uuid(),
  bookingId: z.uuid(),
  status: z.string(),
})

export type PaymentResultSchemaT = z.infer<typeof paymentResultSchema>
