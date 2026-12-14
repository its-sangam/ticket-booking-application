import { Link } from "@tanstack/react-router"
import { CalendarDays, MapPin } from "lucide-react"

import type { Event } from "../data/events"
import { Button } from "@/components/ui/button"

interface EventCardProps {
  event: Event
}

export function EventCard({ event }: EventCardProps) {
  return (
    <article className="group overflow-hidden rounded-xl border bg-card transition-shadow hover:shadow-lg">
      {/* Thumbnail */}
      <div className="aspect-video overflow-hidden">
        <img
          src={event.thumbnail}
          alt={event.name}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </div>

      {/* Event Details */}
      <div className="space-y-4 p-4">
        <h3 className="line-clamp-1 text-lg font-semibold">
          {event.name}
        </h3>

        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <CalendarDays className="size-4 shrink-0" />
            <span>{event.date}</span>
          </div>

          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="size-4 shrink-0" />
            <span className="line-clamp-1">{event.venue}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2 pt-2">
          <Button variant="outline" className="flex-1" asChild>
            <Link
              to="/events/$eventId"
              params={{ eventId: event.id }}
            >
              View Details
            </Link>
          </Button>

          <Button className="flex-1" asChild>
            <Link
              to="/bookings/create/$eventId"
              params={{ eventId: event.id }}
            >
              Book Now
            </Link>
          </Button>
        </div>
      </div>
    </article>
  )
}