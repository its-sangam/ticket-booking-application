import { Injectable } from '@nestjs/common';
import { Prisma } from '@/generated/prisma/client';
import { DomainError } from '@/shared/domain/domain-error';
import { PrismaService } from '@/shared/infrastructure/database/prisma.service';
import { EventStatus, TicketedEvent } from '@/events/domain/event';
import { EventRepository } from '@/events/domain/event.repository';

type Row = Prisma.EventsGetPayload<{ include: { ticketPricing: true } }>;

@Injectable()
export class PrismaEventRepository implements EventRepository {
  constructor(private readonly prisma: PrismaService) {}

  async save(event: TicketedEvent): Promise<void> {
    const { ticketPrices, ...data } = event.snapshot();
    const rows = ticketPrices.map((p) => ({
      id: p.id,
      catalogueId: p.catalogueId,
      amount: new Prisma.Decimal(p.amountMinor).div(100),
    }));

    try {
      await this.prisma.events.upsert({
        where: { id: data.id },
        create: { ...data, ticketPricing: { create: rows } },
        update: {
          ...data,
          ticketPricing: {
            deleteMany: {
              catalogueId: { notIn: rows.map((r) => r.catalogueId) },
            },
            upsert: rows.map((r) => ({
              where: {
                eventId_catalogueId: {
                  eventId: data.id,
                  catalogueId: r.catalogueId,
                },
              },
              create: r,
              update: { amount: r.amount },
            })),
          },
        },
      });
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError) {
        if (e.code === 'P2002')
          throw new DomainError(
            'Event code or price already exists',
            'conflict',
          );
        if (e.code === 'P2003') throw new DomainError('Unknown ticket type');
      }
      throw e;
    }
  }

  async findById(id: string) {
    const row = await this.prisma.events.findUnique({
      where: { id },
      include: { ticketPricing: true },
    });
    return row ? this.toDomain(row) : null;
  }

  async findMany(status?: EventStatus) {
    const rows = await this.prisma.events.findMany({
      where: { status },
      include: { ticketPricing: true },
      orderBy: { eventDate: 'asc' },
    });
    return rows.map((r) => this.toDomain(r));
  }

  private toDomain({ ticketPricing, createdAt, updatedAt, ...row }: Row) {
    return TicketedEvent.restore({
      ...row,
      ticketPrices: ticketPricing.map((p) => ({
        id: p.id,
        catalogueId: p.catalogueId,
        amountMinor: p.amount.mul(100).toNumber(),
      })),
    });
  }
}
