import { events } from "@/features/customer/events/data/event"
import { EventCard } from "@/features/customer/events/components/EventCard"

export function HomePage() {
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

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">
        {events.map((event) => (
          <EventCard key={event.id} event={event} />
        ))}
      </div>
    </section>
  )
}