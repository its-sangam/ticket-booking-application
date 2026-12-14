import { createFileRoute } from '@tanstack/react-router'
import { EventPage } from '@/pages/event'

export const Route = createFileRoute('/events/')({
  component: EventPage,
})
