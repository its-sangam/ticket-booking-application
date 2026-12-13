import { Injectable } from '@nestjs/common';
import { PaymentGateway } from '../domain/payment.gateway';
import { PaymentProps } from '../domain/payment';

@Injectable()
export class PaymentProvider implements PaymentGateway {
    constructor() { }

    async createPayment(props:PaymentProps): Promise<string> {
        return this.buildPaymentUrl(props)
    }

    private async buildPaymentUrl(props: PaymentProps): Promise<string> {
        const paymentId = crypto.randomUUID();

        const params = new URLSearchParams({
            reference: props.reference,
            amount: props.amount.toString(),
            currency: props.currency,
            paymentId,
        });

        return `${process.env.PAYMENT_URL}?${params.toString()}`;
    }
}