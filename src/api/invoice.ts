import type { InvoiceStatus, InvoiceSummary } from "@/types";
import api from "./axios";

const BASE_URL = '/api/invoices';

export const getAllInvoices = (invNo?: string, phone?: string, status?: InvoiceStatus) =>
  api.get<InvoiceSummary[]>(BASE_URL, { params: { invNo, phone, status } });

//used by the view dialog, to get the latest numbers for a single invoice
export const getInvoice = (uuid: string) =>
  api.get<InvoiceSummary>(`${BASE_URL}/${uuid}`);

export const createInvoice = (orderUuid: string, discount: number = 0) =>
  api.post(`${BASE_URL}/${orderUuid}`, null, {
    params: { discount },
    responseType: 'blob'
  });

export const getInvoicePdf = (uuid: string) =>
  api.get(`${BASE_URL}/${uuid}/pdf`, {
    responseType: 'blob'
  });