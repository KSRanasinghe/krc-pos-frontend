export const InvoiceStatus = {
  UNPAID: 'UNPAID',
  PARTIAL: 'PARTIAL',
  PAID: 'PAID'
} as const;

export type InvoiceStatus = typeof InvoiceStatus[keyof typeof InvoiceStatus];

export const INV_STATUSES: InvoiceStatus[] = Object.values(InvoiceStatus);

export interface InvoiceSummary {
  uuid: string;
  invNo: string;
  orderNo: string;
  customer: string;
  netTotal: number;
  paid: number;
  status: InvoiceStatus;
  createdAt: string;
  updatedAt: string;
}