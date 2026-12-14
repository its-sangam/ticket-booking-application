import { Module } from '@nestjs/common';
import { ThrottlerModule } from '@nestjs/throttler';
import { PAYMENT_REPOSITORY } from './domain/payment.repository';
import { PrismaPaymentRepository } from './infrastructure/prisma-payment.repository';
import { PaymentController } from './presentation/payment.controller';
import { ExpirePaymentsJob } from './infrastructure/expire-payments.job';
import { HandlePaymentUseCase } from './application/handle-payment.use-case';

@Module({
  imports: [ThrottlerModule.forRoot([{ ttl: 60_000, limit: 20 }])],
  controllers: [PaymentController],
  providers: [
    ExpirePaymentsJob,
    HandlePaymentUseCase,
    { provide: PAYMENT_REPOSITORY, useClass: PrismaPaymentRepository },
  ],
  exports: [],
})
export class PaymentModule {}
