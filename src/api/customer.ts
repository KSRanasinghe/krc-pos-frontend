import type { CustomerDueRes, CustomerRes } from "@/types";
import api from "./axios";

const BASE_URL = '/api/customer';

export const searchByPhone = (phone: string) =>
  api.get<CustomerRes[]>(`${BASE_URL}/search`, { params: { phone } });

//used by the Customers page - phone is optional, leaving it out returns everyone
export const getAllCustomers = (phone?: string) =>
  api.get<CustomerRes[]>(BASE_URL, { params: { phone } });

//used by the new payment dialog, to show how much the selected customer owes
export const getCustomerDue = (phone: string) =>
  api.get<CustomerDueRes>(`${BASE_URL}/${phone}/due`);