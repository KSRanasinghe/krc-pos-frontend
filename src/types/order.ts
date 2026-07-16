import type { CustomerReq, CustomerRes } from "./customer";

export type OrderStatus = 'PENDING' | 'COMPLETED' | 'CANCELLED';

export const ORDER_STATUSES: OrderStatus[] = ['PENDING', 'COMPLETED', 'CANCELLED'];

export interface OrderItemReq {
  quantity: number;
  variantUuid: string;
}

export interface OrderItemRes {
  uuid: string;
  quantity: number;
  unitPrice: number;
  taskName: string;
  variantLabel: string;
}

export interface OrderReq {
  customer: CustomerReq;
  orderItems: OrderItemReq[];
}

export interface OrderSummary {
  uuid: string;
  status: OrderStatus;
  customer: CustomerRes;
  invoiceNo: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrderDetails {
  order: OrderSummary;
  orderItems: OrderItemRes[];
}

export interface TempOrderItem {
  taskName: string;
  variantUuid: string;
  variantLabel: string;
  price: number;
  quantity: number;
}