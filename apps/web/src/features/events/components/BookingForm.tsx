import { useMutation } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'

import { Button } from '@/components/ui/button'
import { eventsApi } from '@/features/events/api/api'

interface BookingHold {
  holdId: string
  expiresAt: string
  currency: string
  totalAmount: number
}

interface BookingConfirmation {
  bookingId: string
  currency: string
  totalAmount: number
  paymentReference: string
}

interface BookingFormProps {
  eventId: string
  hold: BookingHold
  onConfirmed: (confirmation: BookingConfirmation) => void
}

export function BookingForm({ eventId, hold, onConfirmed }: BookingFormProps) {
  const [idempotencyKey] = useState(() => crypto.randomUUID())

  const confirmationMutation = useMutation({
    mutationFn: (body: {
      holdId: string
      fullName: string
      email: string
      phone: string
      address: string
      remarks?: string
    }) => eventsApi.confirmBooking(eventId, idempotencyKey, body),
    onSuccess: onConfirmed,
  })

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const form = new FormData(event.currentTarget)
    confirmationMutation.mutate({
      holdId: hold.holdId,
      fullName: String(form.get('fullName') ?? '').trim(),
      email: String(form.get('email') ?? '').trim(),
      phone: String(form.get('phone') ?? '').trim(),
      address: String(form.get('address') ?? '').trim(),
      remarks: String(form.get('remarks') ?? '').trim() || undefined,
    })
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <label className="block space-y-1 text-sm">
        <span className="font-medium">Full name</span>
        <input name="fullName" required minLength={2} maxLength={100} autoComplete="name" className="h-10 w-full border bg-background px-3" />
      </label>

      <label className="block space-y-1 text-sm">
        <span className="font-medium">Email</span>
        <input name="email" type="email" required autoComplete="email" className="h-10 w-full border bg-background px-3" />
      </label>

      <label className="block space-y-1 text-sm">
        <span className="font-medium">Phone</span>
        <input name="phone" type="tel" required placeholder="+9779812345678" autoComplete="tel" className="h-10 w-full border bg-background px-3" />
      </label>

      <label className="block space-y-1 text-sm">
        <span className="font-medium">Address</span>
        <input name="address" required minLength={3} maxLength={200} autoComplete="street-address" className="h-10 w-full border bg-background px-3" />
      </label>

      <label className="block space-y-1 text-sm">
        <span className="font-medium">Remarks <span className="text-muted-foreground">(optional)</span></span>
        <textarea name="remarks" maxLength={300} rows={3} className="w-full resize-y border bg-background px-3 py-2" />
      </label>

      {confirmationMutation.isError && (
        <p className="text-destructive">Unable to confirm booking. The hold may have expired.</p>
      )}

      <Button type="submit" size="lg" className="w-full" disabled={confirmationMutation.isPending}>
        {confirmationMutation.isPending ? 'Confirming...' : 'Confirm and continue'}
      </Button>
    </form>
  )
}
