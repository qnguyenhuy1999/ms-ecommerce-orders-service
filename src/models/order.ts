import { ORDER_STATUS, PAYMENT_STATUS } from "@enums";

interface IOrder {
  orderId: string;
  userId: string;
  status: "pending" | "paid" | "cancelled" | "shipped" | "delivered" | "refunded";
  totalAmount: number;
  shippingFee: number;
  paymentMethod: string;
  paymentStatus: "unpaid" | "succeeded" | "failed" | "refunded";
  shippingStatus: "unshipped" | "shipped" | "delivered";
  addressId: string;
  createdAt: Date;
  updatedAt: Date;
}

interface IOrderItem {
  orderItemId: string;
  orderId: string;
  skuId: number;
  quantity: number;
  price: number;
  createdAt: Date;
  updatedAt: Date;
}

interface ITransaction {
  transactionId: string;
  orderId: string;
  amount: number;
  paymentMethod: string;
  status: "pending" | "success" | "failed" | "refunded";
  transactionRef?: string;
  paidAt?: Date;
  refundedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

interface IOrderHistory {
  orderHistoryId: string;
  orderId: string;
  status: string;
  note?: string;
  createdBy?: string;
  createdAt: Date;
}

interface IOrderAddress {
  addressId: string;
  fullName: string;
  phone: string;
  street: string;
  ward: string;
  district: string;
  city: string;
  country: string;
  postalCode?: string;
  createdAt: Date;
  updatedAt: Date;
}

interface ICreateOrderResponse {
  order: any;
  clientSecret: string | null;
}

interface IStripeWebhookResponse {
  received: boolean;
}

interface IRefundResponse {
  refundId: string;
  status: string;
}

interface IUpdateOrderStatusData {
  orderId: string;
  orderStatus: ORDER_STATUS;
  paymentStatus: PAYMENT_STATUS;
  note: string;
  transactionRef: string;
  paidAt?: Date;
  refundedAt?: Date;
}

export {
  ICreateOrderResponse,
  IOrder,
  IOrderAddress,
  IOrderHistory,
  IOrderItem,
  IRefundResponse,
  IStripeWebhookResponse,
  ITransaction,
  IUpdateOrderStatusData,
};
