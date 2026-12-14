import { Link } from '@tanstack/react-router'

import { Button } from '@/components/ui/button'

interface CompletePaymentPageProps {
  eventId: string
  status: 'completed' | 'failed'
  bookingId?: string
}

export function CompletePaymentPage({
  eventId,
  status,
  bookingId,
}: CompletePaymentPageProps) {
  const completed = status === 'completed'

  return (
    <article className="mx-auto max-w-xl space-y-6 py-10 text-center">
      <div className={`border p-6 ${completed ? 'border-green-600' : 'border-destructive'}`}>
        <p className="text-sm text-muted-foreground">
          {completed ? 'Payment successful' : 'Payment failed'}
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight">
          {completed ? 'Booking complete' : 'Booking could not be completed'}
        </h1>
        <p className="mt-3 text-muted-foreground">
          {completed
            ? 'Please check your email for the booking confirmation.'
            : 'No payment was settled. You can try booking again.'}
        </p>
        {bookingId && (
          <p className="mt-4 text-sm text-muted-foreground">Booking reference: {bookingId}</p>
        )}
      </div>

      <Link to="/events/$eventId" params={{ eventId }} search={{ payment: undefined, message: undefined, bookingId: undefined }}>
        <Button variant="outline">Back to event</Button>
      </Link>
    </article>
  )
}
