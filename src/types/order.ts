import type { Customer } from "./customer";

export type OrderStatus = 'PENDING' | 'COMPLETED' | 'CANCELLED';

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
  customer: Customer;
  orderItems: OrderItemReq[];
}

export interface OrderSummary {
  uuid: string;
  status: OrderStatus;
  customer: Customer;
  invoiceNo: string;
  createdAt: string;
  updatedAt: string;
}

export interface OrderDetails {
  order: OrderSummary;
  orderItems: OrderItemRes[];
}