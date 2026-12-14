export const PAYMENT_REPOSITORY = Symbol('PAYMENT_REPOSITORY');

export type Outcome = 'booked' | 'payment_failed' | 'needs_review';

export interface Payment {
  bookingId: string;
  eventId: string;
  status: string;
  amountMinor: number;
  startedAt: Date;
}

export interface PaymentRepository {
  findByReference(reference: string): Promise<Payment | null>;
  settle(referenceId: string, paymentStatus: boolean): Promise<boolean>;
  findStaleReferences(before: Date): Promise<string[]>;
}
