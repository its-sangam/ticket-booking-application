import { Inject, Injectable } from '@nestjs/common';
import { DomainError } from '@/shared/domain/domain-error';
import { BOOKING_REPOSITORY } from '../domain/booking.repository';
import type { BookingRepository } from '../domain/booking.repository';
import { SLOT_STORE } from '../domain/slots';
import type { SlotsStore } from '../domain/slots';

@Injectable()
export class CheckAvailabilityUseCase {
  constructor(
    @Inject(BOOKING_REPOSITORY) private readonly repo: BookingRepository,
    @Inject(SLOT_STORE) private readonly slots: SlotsStore,
  ) {}

  async execute(
    eventId: string,
    { tier, pax = 1 }: { tier?: string; pax?: number },
  ) {
    const tiers = await this.repo.findOpenTiers(eventId);
    if (!tiers)
      throw new DomainError('Event not available for booking', 'not_found');
    if (tier && !tiers.some((t) => t.id === tier)) {
      throw new DomainError('Invalid tier', 'not_found');
    }

    await this.slots.releaseExpired(eventId);
    const held = await this.slots.heldSeats(eventId);

    return tiers
      .filter((t) => !tier || t.id === tier)
      .map((t) => {
        const available = Math.max(0, t.capacity - t.sold - (held[t.id] ?? 0));
        return {
          tier: t.id,
          title: t.title,
          available,
          canBook: available >= pax,
        };
      });
  }
}
