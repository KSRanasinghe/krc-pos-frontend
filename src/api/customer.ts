import type { CustomerRes, Page } from "@/types";
import api from "./axios";

const BASE_URL = '/api/customer';

//phone is optional, leaving it out returns everyone - used both for the Customers
//page's filter and for the customer-search popovers (Order/Payment dialogs)
export const getAllCustomers = (phone?: string, page = 0, size = 10) =>
  api.get<Page<CustomerRes>>(BASE_URL, { params: { phone, page, size } });