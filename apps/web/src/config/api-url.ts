export const API_URL = {
  EVENTS: 'events',
  EVENT: (id: string) => `events/${id}`,
  AVAILABILITY: (id: string) => `events/${id}/availability`,
}