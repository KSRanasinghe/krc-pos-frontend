import type { InvoiceStatus } from "./invoice";

export const PaymentMethod = {
  BANK: 'BANK',
  CASH: 'CASH',
  WALLET_DEDUCTION: 'WALLET_DEDUCTION',
} as const;

export type PaymentMethod = typeof PaymentMethod[keyof typeof PaymentMethod];

export const PAYMENT_METHODS: PaymentMethod[] = Object.values(PaymentMethod);

export interface PaymentReq {
  phone: string;
  amount: number;
  method: PaymentMethod;
}

//one invoice that got (fully or partially) paid off by a payment
export interface SettledInvoice {
  invNo: string;
  amountApplied: number;
  status: InvoiceStatus;
}

export interface PaymentRes {
  uuid: string;
  phone: string;
  customerName: string;
  amount: number;
  method: PaymentMethod;
  paidAt: string;
  walletBalance: number;
  settledInvoices: SettledInvoice[];
}
