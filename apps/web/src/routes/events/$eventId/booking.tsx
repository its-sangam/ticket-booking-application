import { createFileRoute } from '@tanstack/react-router'
import { BookingPage } from '@/pages/booking'

export const Route = createFileRoute('/events/$eventId/booking')({
  validateSearch: (search) => ({
    holdId: typeof search.holdId === 'string' ? search.holdId : '',
    expiresAt: typeof search.expiresAt === 'string' ? search.expiresAt : '',
    currency: typeof search.currency === 'string' ? search.currency : 'USD',
    totalAmount: typeof search.totalAmount === 'number'
      ? search.totalAmount
      : Number(search.totalAmount ?? 0),
  }),
  component: EventBookingRoute,
})

function EventBookingRoute() {
  const { eventId } = Route.useParams()
  const hold = Route.useSearch()

  return <BookingPage eventId={eventId} hold={hold} />
}
