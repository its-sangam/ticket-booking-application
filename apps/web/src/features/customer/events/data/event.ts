export interface Event {
  id: string
  name: string
  date: string
  venue: string
  thumbnail: string
}

export const events: Event[] = [
  {
    id: "1",
    name: "Kathmandu Music Festival",
    date: "December 20, 2026",
    venue: "Bhrikutimandap, Kathmandu",
    thumbnail:
      "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=800",
  },
  {
    id: "2",
    name: "Tech Conference Nepal",
    date: "December 25, 2026",
    venue: "Hyatt Regency, Kathmandu",
    thumbnail:
      "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800",
  },
  {
    id: "3",
    name: "Startup Networking Event",
    date: "January 05, 2027",
    venue: "The Plaza, Kathmandu",
    thumbnail:
      "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=800",
  }
]