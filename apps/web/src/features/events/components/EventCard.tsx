import { Link } from "@tanstack/react-router"
import { CalendarDays, MapPin, Ticket } from "lucide-react"

import type { EventSchemaT } from '@/features/events/api/schema'
import { Button } from "@/components/ui/button"

interface EventCardProps {
  event: EventSchemaT
}

export function EventCard({ event }: EventCardProps) {
  return (
    <article className="group overflow-hidden rounded-xl border bg-card transition-shadow hover:shadow-lg">
      {/* Event Details */}
      <div className="space-y-4 p-4">
        <h3 className="line-clamp-1 text-lg font-semibold">
          {event.title}
        </h3>

        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <CalendarDays className="size-4 shrink-0" />
            <time dateTime={event.eventDate}>
              {new Intl.DateTimeFormat('en', {
                dateStyle: 'long',
                timeStyle: 'short',
              }).format(new Date(event.eventDate))}
            </time>
          </div>

          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="size-4 shrink-0" />
            <span className="line-clamp-1">{event.venue}</span>
          </div>

          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Ticket className="size-4 shrink-0" />
            <span>
              From {event.currency} {event.startingPrice}
            </span>
          </div>
        </div>

        <div className="flex gap-2 pt-2">
          <Link to="/events/$eventId" params={{ eventId: event.id }} search={{ payment: undefined, message: undefined, bookingId: undefined }} className="flex-1">
            <Button className="w-full">
              View Details
            </Button>
          </Link>
        </div>
      </div>
    </article>
  )
}