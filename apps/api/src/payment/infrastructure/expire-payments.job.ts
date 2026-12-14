// payment/presentation/expire-payments.job.ts
import { Inject, Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { HandlePaymentUseCase } from '../application/handle-payment.use-case';
import { PAYMENT_REPOSITORY } from '../domain/payment.repository';
import type { PaymentRepository } from '../domain/payment.repository';

@Injectable()
export class ExpirePaymentsJob {
  private readonly logger = new Logger(ExpirePaymentsJob.name);

  constructor(
    @Inject(PAYMENT_REPOSITORY) private readonly paymentRepo: PaymentRepository,
  ) {}

  @Cron(CronExpression.EVERY_10_MINUTES, { waitForCompletion: true })
  async run() {
    const before = new Date(Date.now() - 10 * 60_000);
    const staleBookings = await this.paymentRepo.findStaleReferences(before);

    for (const reference of staleBookings) {
      await this.paymentRepo.settle(reference, false);
    }
  }
}
