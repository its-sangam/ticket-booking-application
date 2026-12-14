import { Injectable } from '@nestjs/common';
import { Prisma } from '@/generated/prisma/client';
import { DomainError } from '@/shared/domain/domain-error';
import { PrismaService } from '@/shared/infrastructure/database/prisma.service';
import { EventStatus, TicketedEvent } from '@/events/domain/event';
import { EventFilter, EventRepository } from '@/events/domain/event.repository';

type Row = Prisma.EventsGetPayload<{
  include: {
    ticketPricing: {
      include: { catalogue: { select: { title: true; abbreviation: true } } };
    };
  };
}>;

@Injectable()
export class PrismaEventRepository implements EventRepository {
  constructor(private readonly prisma: PrismaService) {}

  async checkCatalogue(tier: string): Promise<boolean> {
    const catalog = await this.prisma.ticketCatalogue.findUnique({
      where: {
        abbreviation: tier,
      },
    });

    return !!catalog;
  }

  async findById(id: string, filter?: EventFilter) {
    const row = await this.prisma.events.findFirst({
      where: { ...this.toWhere(filter), id },
      include: {
        ticketPricing: {
          include: {
            catalogue: { select: { title: true, abbreviation: true } },
          },
        },
      },
    });
    return row ? this.toDomain(row) : null;
  }

  async findMany(filter?: EventFilter) {
    const rows = await this.prisma.events.findMany({
      where: this.toWhere(filter),
      include: {
        ticketPricing: {
          include: {
            catalogue: { select: { title: true, abbreviation: true } },
          },
        },
      },
      orderBy: { eventDate: 'asc' },
    });
    return rows.map((r) => this.toDomain(r));
  }

  private toWhere(filter: EventFilter = {}): Prisma.EventsWhereInput {
    return {
      status: filter.status,
      code: filter.code,
      venue: filter.venue
        ? { contains: filter.venue, mode: 'insensitive' }
        : undefined,
      eventDate: { gte: filter.dateFrom, lte: filter.dateTo },
    };
  }

  private toDomain({ ticketPricing, createdAt, updatedAt, ...row }: Row) {
    return TicketedEvent.restore({
      ...row,
      tickets: ticketPricing.map((p) => ({
        id: p.id,
        title: p.catalogue.title,
        abbreviation: p.catalogue.abbreviation,
        capacity: p.capacity,
        available: p.capacity - p.sold,
        amountMinor: p.amount.mul(100).toNumber(),
      })),
    });
  }
}
