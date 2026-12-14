import { createHash } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import { DomainError } from '@/shared/domain/domain-error';
import type { Customer } from '../domain/booking';
import { BOOKING_REPOSITORY } from '../domain/booking.repository';
import type { BookingRepository } from '../domain/booking.repository';
import { SLOT_STORE } from '../domain/slots';
import type { SlotsStore } from '../domain/slots';

@Injectable()
export class ConfirmBookingUseCase {
  constructor(
    @Inject(BOOKING_REPOSITORY) private readonly bookingRepo: BookingRepository,
    @Inject(SLOT_STORE) private readonly slots: SlotsStore,
  ) {}

  async execute(
    eventId: string,
    key: string,
    { holdId, ...customer }: Customer & { holdId: string },
  ) {
    const requestHash = createHash('sha256')
      .update(
        JSON.stringify([
          eventId,
          holdId,
          customer.fullName,
          customer.email,
          customer.phone,
          customer.address,
          customer.remarks,
        ]),
      )
      .digest('hex');

    if (!(await this.slots.claimIdempotencyKey(key, requestHash))) {
      throw new DomainError('Idempotency key reused with a different request');
    }

    const existing = await this.bookingRepo.findById(holdId);
    if (existing) {
      if (existing.requestHash !== requestHash) {
        throw new DomainError('Booking already submitted', 'conflict');
      }
      await this.slots.removeHold(eventId, holdId);
      return {
        bookingId: existing.id,
        currency: existing.currency,
        totalAmount: existing.totalMinor,
        paymentReference: existing.paymentReference,
      };
    }

    const hold = await this.slots.findHold(eventId, holdId);
    if (!hold)
      throw new DomainError('Hold expired, please start again', 'conflict');

    const booking = await this.bookingRepo.save({
      hold,
      customer,
      idempotencyKey: key,
      requestHash,
    });
    await this.slots.removeHold(eventId, holdId);
    return {
      bookingId: booking.id,
      currency: booking.currency,
      totalAmount: booking.totalMinor,
      paymentReference: booking.paymentReference,
    };
  }
}
