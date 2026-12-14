import { PaymentProps } from './payment';

export const PAYMENT_GATEWAY = Symbol('PAYMENT_GATEWAY');

export interface PaymentGateway {
  createPayment(props: PaymentProps): Promise<string>;
}
