export type PaymentMethod = 'BANK' | 'CASH';

export interface PaymentReq {
  invUuid: string;
  amount: number;
  paymentMethod: PaymentMethod;
}

export interface PaymentRes {
  uuid: string;
  invNo: string;
  amount: number;
  paymentMethod: PaymentMethod;
  paidAt: string;
}