import type { CustomerReq, CustomerRes } from "./customer";

export const OrderStatus = {
  PENDING: 'PENDING',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
} as const;

export type OrderStatus = typeof OrderStatus[keyof typeof OrderStatus];

export const ORDER_STATUSES: OrderStatus[] = Object.values(OrderStatus);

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
  orderNo: string;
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