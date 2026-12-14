import { Inject, Injectable } from '@nestjs/common';
import { DomainError } from '@/shared/domain/domain-error';
import { PAYMENT_REPOSITORY } from '../domain/payment.repository';
import type { PaymentRepository } from '../domain/payment.repository';
import { PaymentStatus } from '@/generated/prisma/enums';

@Injectable()
export class HandlePaymentUseCase {
  constructor(
    @Inject(PAYMENT_REPOSITORY) private readonly paymentRepo: PaymentRepository,
  ) {}

  async execute(reference: string, paymentStatus: boolean) {
    const payment = await this.paymentRepo.findByReference(reference);
    if (!payment) throw new DomainError('Invalid refrence Code', 'not_found');

    if (payment.status != PaymentStatus.inprogress)
      throw new DomainError(
        'Payment already completed or cancelled',
        'invalid',
      );

    // Todo: payment provider verification with amount properly
    // Assuming verification is fine and settling the booking
    const settled = await this.paymentRepo.settle(
      payment.bookingId,
      paymentStatus,
    );
    return { ...payment, settled };
  }
}
