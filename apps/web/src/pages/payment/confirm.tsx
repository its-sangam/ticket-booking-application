import { useQuery } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import { useEffect } from 'react'

import { paymentApi } from '@/features/payment/api/api'

interface ConfirmPaymentProps {
  eventId: string
  bookingId: string
  currency: string
  totalAmount: number
  paymentReference: string
  status: 'success' | 'failure'
}

export function ConfirmPayment(props: ConfirmPaymentProps) {
  const navigate = useNavigate()
  const result = useQuery({
    queryKey: ['payment-result', props.paymentReference, props.status],
    queryFn: () => paymentApi.confirm(props.paymentReference, props.status),
    enabled: Boolean(props.paymentReference),
    retry: false,
  })

  useEffect(() => {
    if (!result.data) return

    const success = props.status === 'success' && result.data.settled
    void navigate({
      to: '/events/$eventId/complete',
      params: { eventId: result.data.eventId },
      search: {
        status: success ? 'completed' : 'failed',
        bookingId: result.data.bookingId,
      },
      replace: true,
    })
  }, [navigate, props.status, result.data])

  if (!props.paymentReference) {
    return <p className="py-8 text-center text-muted-foreground">No payment reference found.</p>
  }

  if (result.isError) {
    return <p className="py-8 text-center text-destructive">Unable to settle payment.</p>
  }

  return (
    <section className="mx-auto max-w-xl space-y-4 py-12 text-center">
      <h1 className="text-2xl font-semibold">Processing payment</h1>
      <p className="text-muted-foreground" aria-live="polite">
        Updating booking {props.bookingId}...
      </p>
    </section>
  )
}