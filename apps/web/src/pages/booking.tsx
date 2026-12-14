import { Link } from '@tanstack/react-router'
import { ArrowLeft, Clock } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'

import { BookingForm } from '@/features/events/components/BookingForm'
import { Button } from '@/components/ui/button'

interface BookingHold {
  holdId: string
  expiresAt: string
  currency: string
  totalAmount: number
}

interface BookingPageProps {
  eventId: string
  hold: BookingHold
}

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
}

export function BookingPage({ eventId, hold }: BookingPageProps) {
    const navigate = useNavigate()
  const storedHold = (() => {
    try {
      return JSON.parse(sessionStorage.getItem(`booking-hold:${eventId}`) ?? '{}') as Partial<BookingHold>
    } catch {
      return {}
    }
  })()

  const activeHold: BookingHold = {
    holdId: hold.holdId || storedHold.holdId || '',
    expiresAt: hold.expiresAt || storedHold.expiresAt || '',
    currency: hold.currency || storedHold.currency || 'USD',
    totalAmount: hold.totalAmount || storedHold.totalAmount || 0,
  }

  const [secondsLeft, setSecondsLeft] = useState(() => {
    if (!activeHold.expiresAt) return 0
    return Math.max(0, Math.ceil((new Date(activeHold.expiresAt).getTime() - Date.now()) / 1000))
  })

  useEffect(() => {
    if (!activeHold.expiresAt) return

    const updateTimer = () => {
      setSecondsLeft(Math.max(0, Math.ceil((new Date(activeHold.expiresAt).getTime() - Date.now()) / 1000)))
    }

    updateTimer()
    const timer = window.setInterval(updateTimer, 1000)
    return () => window.clearInterval(timer)
  }, [activeHold.expiresAt])

  if (!activeHold.holdId) {
    return (
      <section className="mx-auto max-w-xl space-y-4 py-8">
        <h1 className="text-2xl font-semibold">Missing ticket hold</h1>
        <p className="text-muted-foreground">Start a booking from the event page first.</p>
        <Link to="/events/$eventId" params={{ eventId }} search={{ payment: undefined, message: undefined, bookingId: undefined }}>
          <Button variant="outline">Back to event</Button>
        </Link>
      </section>
    )
  }
  const proceedPayment = async (data: {
    bookingId: string
    currency: string
    totalAmount: number
    paymentReference: string
  }) => {
    await navigate({
      to: '/payment/proceed',
      search: {
        eventId,
        bookingId: data.bookingId,
        currency: data.currency,
        totalAmount: data.totalAmount,
        paymentReference: data.paymentReference,
      },
      replace: true,
    })
  }

  const expired = secondsLeft <= 0

  return (
    <article className="mx-auto max-w-xl space-y-6 py-8">
      <Link to="/events/$eventId" params={{ eventId }} search={{ payment: undefined, message: undefined, bookingId: undefined }} className="inline-flex">
        <Button variant="ghost" className="gap-2 px-0">
          <ArrowLeft className="size-4" />
          Back to event
        </Button>
      </Link>

      <header>
        <h1 className="text-3xl font-bold tracking-tight">Checkout</h1>
        <p className="mt-2 text-sm text-muted-foreground">Complete your details before the hold expires.</p>
      </header>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="flex items-center justify-between border p-4">
          <span className="text-sm text-muted-foreground">Total</span>
          <strong>{activeHold.currency} {activeHold.totalAmount}</strong>
        </div>
        <div className={`flex items-center justify-between border p-4 ${secondsLeft <= 60 ? 'border-destructive' : ''}`}>
          <span className="flex items-center gap-2 text-sm text-muted-foreground">
            <Clock className="size-4" /> Time remaining
          </span>
          <strong className={secondsLeft <= 60 ? 'text-destructive' : ''} aria-live="polite">
            {expired ? 'Expired' : formatTime(secondsLeft)}
          </strong>
        </div>
      </div>

      {expired ? (
        <div className="space-y-4 border p-4">
          <p className="font-medium">Your ticket hold has expired.</p>
          <Link to="/events/$eventId" params={{ eventId }} search={{ payment: undefined, message: undefined, bookingId: undefined }}>
            <Button variant="outline">Choose tickets again</Button>
          </Link>
        </div>
      ) : (
        <BookingForm
          eventId={eventId}
          hold={activeHold}
          onConfirmed={proceedPayment}
        />
      )}
    </article>
  )
}
