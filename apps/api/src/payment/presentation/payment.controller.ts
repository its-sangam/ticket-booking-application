// payment/presentation/payment.controller.ts
import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ThrottlerGuard } from '@nestjs/throttler';
import { HandlePaymentUseCase } from '../application/handle-payment.use-case';

@ApiTags('Payments')
@Controller('payments')
@UseGuards(ThrottlerGuard)
export class PaymentController {
  constructor(private readonly handlePaymentUseCase: HandlePaymentUseCase) {}

  @Get(':reference/success')
  success(@Param('reference') reference: string) {
    return this.handle(reference, true);
  }

  @Get(':reference/failure')
  failure(@Param('reference') reference: string) {
    return this.handle(reference, false);
  }

  private async handle(reference: string, success: boolean) {
    const response = await this.handlePaymentUseCase.execute(
      reference,
      success,
    );

    return {
      settled: response.settled,
      eventId: response.eventId,
      bookingId: response.bookingId,
      status: success ? 'completed' : 'failed',
    };
  }
}
