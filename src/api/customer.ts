import type { CustomerRes } from "@/types";
import api from "./axios";

const BASE_URL = '/api/customer';

//phone is optional, leaving it out returns everyone - used both for the Customers
//page's filter and for the customer-search popovers (Order/Payment dialogs)
export const getAllCustomers = (phone?: string) =>
  api.get<CustomerRes[]>(BASE_URL, { params: { phone } });