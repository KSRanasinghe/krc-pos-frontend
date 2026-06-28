export type InvoiceStatus = 'UNPAID' | 'PARTIAL' | 'PAID';

export interface InvoiceSummary {
  uuid: string;
  invNo: string;
  customer: string;
  netTotal: number;
  status: InvoiceStatus;
  createdAt: string;
  updatedAt: string;
}