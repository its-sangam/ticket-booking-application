import { queryOptions } from '@tanstack/react-query'
import { API_URL } from '@/config/api-url'
import { apiClient } from '@/lib/api-client'
import {
  bookingConfirmationSchema,
  bookingHoldSchema,
  availabilitySchema,
  eventDetailSchema,
  eventsSchema,
} from './schema'

export const eventsApi = {
  list: () => apiClient.get(API_URL.EVENTS).json().then(eventsSchema.parse),
  detail: (id: string) =>
    apiClient.get(API_URL.EVENT(id)).json().then(eventDetailSchema.parse),
  startBooking: (eventId: string, tier: string, pax: number) =>
    apiClient
      .post(`events/${eventId}/booking`, { json: { tier, pax } })
      .json()
      .then(bookingHoldSchema.parse),
  availability: (eventId: string, tier?: string, pax = 1) => {
    const search = new URLSearchParams({ pax: String(pax) })
    if (tier) search.set('tier', tier)

    return apiClient
      .get(`${API_URL.AVAILABILITY(eventId)}?${search.toString()}`)
      .json()
      .then(availabilitySchema.parse)
  },
  confirmBooking: (
    eventId: string,
    idempotencyKey: string,
    body: {
      holdId: string
      fullName: string
      email: string
      phone: string
      address: string
      remarks?: string
    },
  ) =>
    apiClient
      .post(`events/${eventId}/booking/confirm`, {
        headers: { 'Idempotency-Key': idempotencyKey },
        json: body,
      })
      .json()
      .then(bookingConfirmationSchema.parse),
}

export const eventsQuery = queryOptions({
  queryKey: ['events'],
  queryFn: eventsApi.list,
})

export const eventQuery = (id: string) =>
  queryOptions({
    queryKey: ['events', id],
    queryFn: () => eventsApi.detail(id),
  })