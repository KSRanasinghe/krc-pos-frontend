import type { OrderDetails, OrderItemReq, OrderReq, OrderStatus, OrderSummary, Page } from "@/types";
import api from "./axios";

const BASE_URL = '/api/orders';

export const getAllOrders = (status?: OrderStatus, phone?: string, orderNo?: string, page = 0, size = 10) =>
  api.get<Page<OrderSummary>>(BASE_URL, { params: { status, phone, orderNo, page, size } })

export const createOrder = (data: OrderReq) =>
  api.post<OrderSummary>(BASE_URL, data);

export const getOrder = (uuid: string) =>
  api.get<OrderDetails>(`${BASE_URL}/${uuid}`);

export const addNewItems = (uuid: string, items: OrderItemReq[]) =>
  api.post<OrderSummary>(`${BASE_URL}/${uuid}/items`, items);

export const cancelOrder = (uuid: string) =>
  api.patch<OrderSummary>(`${BASE_URL}/${uuid}/status`);

export const deleteOrderItem = (uuid: string) =>
  api.delete<void>(`${BASE_URL}/items/${uuid}`);