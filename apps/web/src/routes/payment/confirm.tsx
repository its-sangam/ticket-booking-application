import { createFileRoute } from '@tanstack/react-router'

import { ConfirmPayment } from '@/pages/payment/confirm'

export const Route = createFileRoute('/payment/confirm')({
  validateSearch: (search) => ({
    eventId: typeof search.eventId === 'string' ? search.eventId : '',
    bookingId: typeof search.bookingId === 'string' ? search.bookingId : '',
    currency: typeof search.currency === 'string' ? search.currency : 'USD',
    totalAmount: Number(search.totalAmount ?? 0),
    paymentReference: typeof search.paymentReference === 'string' ? search.paymentReference : '',
    status: search.status === 'failure' ? 'failure' as const : 'success' as const,
  }),
  component: PaymentConfirmRoute,
})

function PaymentConfirmRoute() {
  const payment = Route.useSearch()
  return <ConfirmPayment {...payment} />
}
