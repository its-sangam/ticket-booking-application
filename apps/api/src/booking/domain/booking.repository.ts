import type { BookingRecord, Customer, Tier } from './booking';
import type { Hold } from './slots';

export const BOOKING_REPOSITORY = Symbol('BOOKING_REPOSITORY');

export interface NewBooking {
  hold: Hold;
  customer: Customer;
  idempotencyKey: string;
  requestHash: string;
}

export interface BookingRepository {
  findOpenTiers(eventId: string): Promise<Tier[] | null>;
  findById(id: string): Promise<BookingRecord | null>;
  save(input: NewBooking): Promise<BookingRecord>;
}
