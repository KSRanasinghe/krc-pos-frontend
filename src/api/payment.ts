import type { PaymentReq, PaymentRes } from "@/types";
import api from "./axios";

const BASE_URL = '/api/payments';

export const getAllPayments = (invNo?: string) =>
  api.get<PaymentRes[]>(BASE_URL, { params: { invNo } });

export const createPayment = (data: PaymentReq) =>
  api.post<PaymentRes>(BASE_URL, data);