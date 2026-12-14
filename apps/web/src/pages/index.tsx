import { useQuery } from '@tanstack/react-query'
import { EventCard } from '@/features/events/components/EventCard'
import { eventsQuery } from '@/features/events/api/api'

export function HomePage() {
  const { data: events, isPending, isError } = useQuery(eventsQuery)

  return (
    <section className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">
          Discover Events
        </h1>

        <p className="text-muted-foreground">
          Find and book tickets for your favorite events.
        </p>
      </div>

      {isPending && <p className="text-muted-foreground">Loading events...</p>}
      {isError && <p className="text-destructive">Unable to load events.</p>}

      {events && (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">
          {events.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      )}
    </section>
  )
}