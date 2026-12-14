import { useNavigate } from '@tanstack/react-router'

interface ProceedPaymentProps {
  eventId: string
  bookingId: string
  currency: string
  totalAmount: number
  paymentReference: string
}

export function ProceedPayment(props: ProceedPaymentProps) {
  const navigate = useNavigate()

  const handlePayment = (status: 'success' | 'failure') => {
    void navigate({
      to: '/payment/confirm',
      search: {
        eventId: props.eventId,
        bookingId: props.bookingId,
        currency: props.currency,
        totalAmount: props.totalAmount,
        paymentReference: props.paymentReference,
        status,
      },
      replace: true,
    })
  }

  if (!props.bookingId || !props.paymentReference) {
    return (
      <section className="mx-auto max-w-xl space-y-4 py-8">
        <h1 className="text-2xl font-semibold">Payment unavailable</h1>
        <p className="text-muted-foreground">Start and confirm a booking before proceeding to payment.</p>
      </section>
    )
  }

  return (
    <section className="mx-auto max-w-xl space-y-6 py-8">
      <div className="border p-6">
        <p className="text-sm text-muted-foreground">Booking confirmed</p>
        <h1 className="mt-1 text-2xl font-semibold">Payment required</h1>
        <p className="mt-3 text-muted-foreground">
          Booking {props.bookingId} - {props.currency} {props.totalAmount}
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={() => handlePayment('success')} className="inline-flex h-9 items-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground">
          Complete payment
        </button>
        <button type="button" onClick={() => handlePayment('failure')} className="inline-flex h-9 items-center rounded-lg border px-4 text-sm font-medium">
          Payment failed
        </button>
      </div>
    </section>
  )
}