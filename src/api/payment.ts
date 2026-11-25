import type { PaymentReq, PaymentRes } from "@/types";
import api from "./axios";

const BASE_URL = '/api/payments';

//only phone filtering exists on the backend - sorting is done on our side
export const getAllPayments = (phone?: string) =>
  api.get<PaymentRes[]>(BASE_URL, { params: { phone } });

//backend sends back the receipt as a ready-to-download pdf, not json
export const createPayment = (data: PaymentReq) =>
  api.post(BASE_URL, data, { responseType: 'blob' });

//re-downloads the receipt for an existing payment
export const getPaymentPdf = (uuid: string) =>
  api.get(`${BASE_URL}/${uuid}/pdf`, { responseType: 'blob' });
