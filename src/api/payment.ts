import type { PaymentReq, PaymentRes, Page } from "@/types";
import api from "./axios";

const BASE_URL = '/api/payments';

export const getAllPayments = (phone?: string, sortDir: 'asc' | 'desc' = 'desc', page = 0, size = 10) =>
  api.get<Page<PaymentRes>>(BASE_URL, { params: { phone, sort: `paidAt,${sortDir}`, page, size } });

//backend sends back the receipt as a ready-to-download pdf, not json
export const createPayment = (data: PaymentReq) =>
  api.post(BASE_URL, data, { responseType: 'blob' });

//re-downloads the receipt for an existing payment
export const getPaymentPdf = (uuid: string) =>
  api.get(`${BASE_URL}/${uuid}/pdf`, { responseType: 'blob' });
