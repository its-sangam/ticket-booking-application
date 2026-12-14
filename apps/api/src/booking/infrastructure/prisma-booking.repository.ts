import { Injectable } from '@nestjs/common';
import {
  BookingStatus,
  EventStatus,
  PaymentStatus,
  Prisma,
} from '@/generated/prisma/client';
import { DomainError } from '@/shared/domain/domain-error';
import { PrismaService } from '@/shared/infrastructure/database/prisma.service';
import type { BookingRecord } from '../domain/booking';
import type {
  BookingRepository,
  NewBooking,
} from '../domain/booking.repository';

const include = {
  transactions: { take: 1, orderBy: { startedAt: 'desc' as const } },
};
type Row = Prisma.BookingGetPayload<{ include: typeof include }>;

const toRecord = (r: Row): BookingRecord => ({
  id: r.id,
  status: r.status,
  currency: r.currency,
  totalMinor: r.totalAmount.mul(100).toNumber(),
  requestHash: r.requestHash,
  paymentReference: r.transactions[0].paymentReference,
});

@Injectable()
export class PrismaBookingRepository implements BookingRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findOpenTiers(eventId: string) {
    const event = await this.prisma.events.findFirst({
      where: {
        id: eventId,
        status: EventStatus.ongoing,
        eventDate: {
          gt: new Date(),
        },
      },
      include: { ticketPricing: { include: { catalogue: true } } },
    });
    return (
      event &&
      event.ticketPricing.map((p) => ({
        id: p.id,
        title: p.catalogue.title,
        currency: event.currency,
        unitMinor: p.amount.mul(100).toNumber(),
        capacity: p.capacity,
        sold: p.sold,
      }))
    );
  }

  async findById(id: string) {
    const row = await this.prisma.booking.findUnique({
      where: { id },
      include,
    });
    return row && toRecord(row);
  }

  async save({ hold, customer, idempotencyKey, requestHash }: NewBooking) {
    try {
      return await this.prisma.$transaction(async (tx) => {
        const event = await tx.events.findFirst({
          where: {
            id: hold.eventId,
            status: EventStatus.ongoing,
            eventDate: {
              gt: new Date(),
            },
          },
        });
        if (!event) throw new DomainError('Event is closed', 'conflict');

        const count = await tx.$executeRaw`
          UPDATE "ticket_pricing" SET "sold" = "sold" + ${hold.pax}
          WHERE "id" = ${hold.tier} AND "sold" + ${hold.pax} <= "capacity"`;
        if (!count)
          throw new DomainError('Not enough seats available', 'conflict');

        const amount = new Prisma.Decimal(hold.unitMinor)
          .mul(hold.pax)
          .div(100);
        const row = await tx.booking.create({
          data: {
            ...customer,
            id: hold.id,
            eventId: hold.eventId,
            ticketPricingId: hold.tier,
            quantity: hold.pax,
            status: BookingStatus.payment_processing,
            unitPrice: new Prisma.Decimal(hold.unitMinor).div(100),
            totalAmount: amount,
            currency: event.currency,
            idempotencyKey,
            requestHash,
            transactions: {
              create: {
                provider: 'fake',
                status: PaymentStatus.inprogress,
                paymentReference: `PAY-${hold.id}`,
                amount,
              },
            },
          },
          include,
        });
        return toRecord(row);
      });
    } catch (e) {
      if (
        e instanceof Prisma.PrismaClientKnownRequestError &&
        e.code === 'P2002'
      ) {
        const existing = await this.findById(hold.id); // parallel double click
        if (existing?.requestHash === requestHash) return existing;
        throw new DomainError('Duplicate request', 'conflict');
      }
      throw e;
    }
  }
}
