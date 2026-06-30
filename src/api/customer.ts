import type { Customer } from "@/types";
import api from "./axios";

const BASE_URL = '/api/customer';

export const searchByPhone = (phone: string) =>
  api.get<Customer[]>(`${BASE_URL}/search`, { params: { phone } });