import { createFileRoute } from '@tanstack/react-router'

import { CompletePaymentPage } from '@/pages/events/complete'

export const Route = createFileRoute('/events/$eventId/complete')({
  validateSearch: (search) => ({
    status: search.status === 'failed' ? 'failed' as const : 'completed' as const,
    bookingId: typeof search.bookingId === 'string' ? search.bookingId : undefined,
  }),
  component: CompletePaymentRoute,
})

function CompletePaymentRoute() {
  const { eventId } = Route.useParams()
  const search = Route.useSearch()

  return (
    <CompletePaymentPage
      eventId={eventId}
      status={search.status}
      bookingId={search.bookingId}
    />
  )
}
