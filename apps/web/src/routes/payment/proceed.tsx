import { createFileRoute } from '@tanstack/react-router'

import { ProceedPayment } from '@/pages/payment/proceed'

export const Route = createFileRoute('/payment/proceed')({
  validateSearch: (search) => ({
    eventId: typeof search.eventId === 'string' ? search.eventId : '',
    bookingId: typeof search.bookingId === 'string' ? search.bookingId : '',
    currency: typeof search.currency === 'string' ? search.currency : 'USD',
    totalAmount: Number(search.totalAmount ?? 0),
    paymentReference: typeof search.paymentReference === 'string' ? search.paymentReference : '',
  }),
  component: PaymentProceedRoute,
})

function PaymentProceedRoute() {
  const payment = Route.useSearch()
  return <ProceedPayment {...payment} />
}
