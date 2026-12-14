import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/shared/infrastructure/database/prisma.service';
import type { PaymentRepository } from '../domain/payment.repository';
import { BookingStatus, PaymentStatus } from '@/generated/prisma/enums';

@Injectable()
export class PrismaPaymentRepository implements PaymentRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByReference(paymentReference: string) {
    const t = await this.prisma.transaction.findUnique({
      where: { paymentReference },
      include: { booking: true },
    });
    return (
      t && {
        bookingId: t.bookingId,
        eventId: t.booking.eventId,
        status: t.status,
        amountMinor: t.amount.mul(100).toNumber(),
        startedAt: t.startedAt,
      }
    );
  }

  async settle(id: string, success: boolean): Promise<boolean> {
    const result = await this.prisma.$transaction(async (tx) => {
      const booking = await tx.booking.findUniqueOrThrow({ where: { id } });

      const processing = booking.status === BookingStatus.payment_processing;
      const lateSuccess =
        success && booking.status === BookingStatus.payment_failed;
      if (!processing && !lateSuccess) return false;

      let status: BookingStatus = success
        ? BookingStatus.booked
        : BookingStatus.payment_failed;

      const { count } = await tx.booking.updateMany({
        where: { id, status: booking.status },
        data: { status },
      });
      if (!count) return false;

      if (!success) {
        await tx.ticketPricing.update({
          where: { id: booking.ticketPricingId },
          data: { sold: { decrement: booking.quantity } },
        });
      } else if (lateSuccess) {
        // take the released seats again, only if available
        const { capacity } = await tx.ticketPricing.findUniqueOrThrow({
          where: { id: booking.ticketPricingId },
        });
        const seats = await tx.ticketPricing.updateMany({
          where: {
            id: booking.ticketPricingId,
            sold: { lte: capacity - booking.quantity },
          },
          data: { sold: { increment: booking.quantity } },
        });
        if (!seats.count) {
          status = BookingStatus.needs_review;
          await tx.booking.update({ where: { id }, data: { status } });
        }
      }
      await tx.transaction.updateMany({
        where: { bookingId: id, status: { not: PaymentStatus.completed } },
        data: {
          status: success ? PaymentStatus.completed : PaymentStatus.failed,
          completedAt: new Date(),
        },
      });
      return true;
    });

    return result;
  }

  async findStaleReferences(before: Date) {
    const rows = await this.prisma.transaction.findMany({
      where: {
        startedAt: { lt: before },
        booking: { status: 'payment_processing' },
      },
      select: { paymentReference: true },
      orderBy: { startedAt: 'asc' },
      take: 100,
    });
    return rows.map((r) => r.paymentReference);
  }
}
