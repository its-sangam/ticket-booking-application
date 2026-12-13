// payment/presentation/payment.controller.ts
import { Controller, Get, Param, Redirect, UseGuards } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ThrottlerGuard } from '@nestjs/throttler';
import { HandlePaymentUseCase } from '../application/handle-payment.use-case';

@ApiTags('Payments')
@Controller('payments')
@UseGuards(ThrottlerGuard)
export class PaymentController {
  constructor(
    private readonly handlePaymentUseCase: HandlePaymentUseCase
  ) { }

  @Get(':reference/success')
  @Redirect()
  success(@Param('reference') reference: string) {
    return this.handle(reference, true);
  }

  @Get(':reference/failure')
  @Redirect()
  failure(@Param('reference') reference: string) {
    return this.handle(reference, false);
  }

  private async handle(reference: string, success: boolean) {
    const response = await this.handlePaymentUseCase.execute(reference, success);
    if (response)
      return { status: response, message: 'Payment settled!' }
    else
      return { status: response, message: 'Error settling payment!' }
  }
}