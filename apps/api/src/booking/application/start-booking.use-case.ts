import { randomUUID } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import { DomainError } from '@/shared/domain/domain-error';
import { BOOKING_REPOSITORY } from '../domain/booking.repository';
import type { BookingRepository } from '../domain/booking.repository';
import { SLOT_STORE } from '../domain/slots';
import type { SlotsStore } from '../domain/slots';

@Injectable()
export class StartBookingUseCase {
  constructor(
    @Inject(BOOKING_REPOSITORY) private readonly repo: BookingRepository,
    @Inject(SLOT_STORE) private readonly slots: SlotsStore,
  ) {}

  async execute(eventId: string, { tier, pax }: { tier: string; pax: number }) {
    const tiers = await this.repo.findOpenTiers(eventId);
    if (!tiers)
      throw new DomainError('Event not available for booking', 'not_found');
    const selected = tiers.find((t) => t.id === tier);
    if (!selected) throw new DomainError('Invalid tier', 'not_found');

    const hold = {
      id: randomUUID(),
      eventId,
      tier,
      pax,
      unitMinor: selected.unitMinor,
      currency: selected.currency,
      expiresAt: new Date(Date.now() + 10 * 60_000).toISOString(),
    };
    const held = await this.slots.holdSlot(
      hold,
      selected.capacity - selected.sold,
    );
    if (!held) throw new DomainError('Not enough seats available', 'conflict');

    return {
      holdId: hold.id,
      expiresAt: hold.expiresAt,
      currency: hold.currency,
      totalAmount: (hold.unitMinor * pax) / 100,
    };
  }
}
