import { createFileRoute } from '@tanstack/react-router'

import { EventPage } from '@/pages/event'

export const Route = createFileRoute('/events/$eventId/')({
  component: EventDetailRoute,
})

function EventDetailRoute() {
  const { eventId } = Route.useParams()
  return <EventPage eventId={eventId} />
}
