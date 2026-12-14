import { useMutation, useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { ArrowLeft, CalendarDays, MapPin, Ticket } from 'lucide-react'

import { eventsApi, eventQuery } from '@/features/events/api/api'
import { Button } from '@/components/ui/button'

interface EventPageProps {
    eventId: string
    paymentStatus?: 'completed' | 'failed'
    paymentMessage?: string
    bookingId?: string
}

export function EventPage({ eventId, paymentStatus, paymentMessage, bookingId }: EventPageProps) {
    const navigate = useNavigate()
    const { data: event, isPending, isError, error } = useQuery(eventQuery(eventId))
    const availabilityQuery = useQuery({
        queryKey: ['event-availability', eventId],
        queryFn: () => eventsApi.availability(eventId),
        refetchInterval: 10_000,
    })
    const [selectedTier, setSelectedTier] = useState('')
    const [quantity, setQuantity] = useState(1)

    useEffect(() => {
        const firstAvailable = event?.ticketPrices.find((tier) => tier.available > 0)
        setSelectedTier(firstAvailable?.id ?? '')
        setQuantity(1)
    }, [event])

    const bookingMutation = useMutation({
        mutationFn: () => eventsApi.startBooking(eventId, selectedTier, quantity),
        onSuccess: async (hold) => {
            sessionStorage.setItem(`booking-hold:${eventId}`, JSON.stringify(hold))
            await navigate({
                to: '/events/$eventId/booking',
                params: { eventId },
                search: {
                    holdId: hold.holdId,
                    expiresAt: hold.expiresAt,
                    currency: hold.currency,
                    totalAmount: hold.totalAmount,
                },
            })
        },
    })

    if (isPending) return <p className="text-muted-foreground">Loading event details...</p>

    if (isError) {
        return (
            <section className="space-y-4">
                <p className="text-destructive">
                    {error instanceof Error ? error.message : 'Unable to load event details.'}
                </p>
                <Link to="/" className="inline-flex"><Button variant="outline">Back to events</Button></Link>
            </section>
        )
    }

    const eventDate = new Intl.DateTimeFormat('en', { dateStyle: 'long', timeStyle: 'short' })
        .format(new Date(event.eventDate))
    const startingPrice = new Intl.NumberFormat('en', { style: 'currency', currency: event.currency })
        .format(event.startingPrice)
    const liveAvailability = new Map(
        availabilityQuery.data?.map((tier) => [tier.tier, tier.available]) ?? [],
    )
    const ticketPrices = event.ticketPrices.map((tier) => ({
        ...tier,
        available: liveAvailability.get(tier.id) ?? tier.available,
    }))
    const canBook = event.status === 'ongoing' && ticketPrices.some((tier) => tier.available > 0)
    const selectedTierData = ticketPrices.find((tier) => tier.id === selectedTier)
    const maxQuantity = Math.min(selectedTierData?.available ?? 0, 10)

    return (
        <article className="space-y-8">
            <Link to="/" className="inline-flex">
                <Button variant="ghost" className="gap-2 px-0"><ArrowLeft className="size-4" />All events</Button>
            </Link>

            {paymentStatus && (
                <div className={`border p-4 ${paymentStatus === 'completed' ? 'border-green-600 bg-green-50' : 'border-destructive bg-destructive/5'}`}>
                    <p className="font-medium">
                        {paymentStatus === 'completed' ? 'Booking completed' : 'Booking failed'}
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                        {paymentMessage ?? (paymentStatus === 'completed' ? 'Please check your mail.' : 'Payment was unsuccessful.')}
                    </p>
                    {bookingId && <p className="mt-1 text-xs text-muted-foreground">Booking reference: {bookingId}</p>}
                </div>
            )}

            <header className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground">{event.code}</p>
                <h1 className="text-3xl font-bold tracking-tight">{event.title}</h1>
                {event.description && <p className="max-w-2xl text-muted-foreground">{event.description}</p>}
            </header>

            <dl className="grid gap-4 sm:grid-cols-2">
                <div className="flex items-center gap-3 border-b pb-4">
                    <CalendarDays className="size-5 text-muted-foreground" />
                    <div><dt className="text-sm text-muted-foreground">Date</dt><dd className="font-medium"><time dateTime={event.eventDate}>{eventDate}</time></dd></div>
                </div>
                <div className="flex items-center gap-3 border-b pb-4">
                    <MapPin className="size-5 text-muted-foreground" />
                    <div><dt className="text-sm text-muted-foreground">Venue</dt><dd className="font-medium">{event.venue}</dd></div>
                </div>
                <div className="flex items-center gap-3 border-b pb-4">
                    <Ticket className="size-5 text-muted-foreground" />
                    <div><dt className="text-sm text-muted-foreground">Starting price</dt><dd className="font-medium">{startingPrice}</dd></div>
                </div>
                <div className="flex items-center gap-3 border-b pb-4">
                    <div><dt className="text-sm text-muted-foreground">Status</dt><dd className="font-medium capitalize">{event.status}</dd></div>
                </div>
            </dl>

            {event.ticketPrices.length > 0 && (
                <section className="space-y-4">
                    <h2 className="text-xl font-semibold">Choose tickets</h2>
                    <div className="grid gap-3 sm:grid-cols-3">
                        {ticketPrices.map((tier) => {
                            const isSelected = selectedTier === tier.id
                            const unavailable = tier.available === 0 || !canBook

                            return (
                                <label
                                    key={tier.id}
                                    className={`relative flex min-h-28 cursor-pointer flex-col justify-between border p-4 transition-colors ${isSelected ? 'border-primary bg-primary/5' : 'border-border'
                                        } ${unavailable ? 'cursor-not-allowed opacity-50' : ''}`}
                                >
                                    <input
                                        type="radio"
                                        name="ticket-tier"
                                        value={tier.id}
                                        checked={isSelected}
                                        disabled={unavailable}
                                        onChange={() => {
                                            setSelectedTier(tier.id)
                                            setQuantity(1)
                                        }}
                                        className="absolute right-4 top-4"
                                    />
                                    <div className="pr-8">
                                        <span className="block font-medium">{tier.title}</span>
                                        <span className="text-sm text-muted-foreground">{tier.abbreviation}</span>
                                    </div>
                                    <div className="mt-4 flex items-end justify-between gap-2">
                                        <span className="text-lg font-semibold">
                                            {new Intl.NumberFormat('en', { style: 'currency', currency: event.currency }).format(tier.amount)}
                                        </span>
                                        <span className="text-sm text-muted-foreground">
                                            {tier.available > 0 ? `${tier.available} available` : 'Sold out'}
                                        </span>
                                    </div>
                                </label>
                            )
                        })}
                    </div>

                    <div className="flex flex-wrap items-end gap-3">
                        <label className="space-y-1 text-sm">
                            <span className="block font-medium">Quantity</span>
                            <select
                                value={quantity}
                                onChange={(input) => setQuantity(Number(input.target.value))}
                                disabled={!canBook}
                                className="h-9 border bg-background px-3"
                            >
                                {Array.from({ length: Math.max(maxQuantity, 1) }, (_, index) => index + 1).map((value) => (
                                    <option key={value} value={value}>{value}</option>
                                ))}
                            </select>
                        </label>

                        <Button
                            size="lg"
                            disabled={!canBook || !selectedTier || bookingMutation.isPending}
                            onClick={() => bookingMutation.mutate()}
                        >
                            {bookingMutation.isPending ? 'Holding tickets...' : 'Book Now'}
                        </Button>
                    </div>

                    {availabilityQuery.isError && (
                        <p className="text-muted-foreground">Live availability could not be refreshed. Showing saved availability.</p>
                    )}
                    {bookingMutation.isError && (
                        <p className="text-destructive">
                            {bookingMutation.error instanceof Error
                                ? bookingMutation.error.message
                                : 'Unable to hold tickets. Please try again.'}
                        </p>
                    )}
                </section>
            )}
        </article>
    )
}