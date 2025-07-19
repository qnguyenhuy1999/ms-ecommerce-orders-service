enum ORDER_STATUS {
  PENDING = "pending",
  PAID = "paid",
  SHIPPED = "shipped",
  DELIVERED = "delivered",
  CANCELLED = "cancelled",
  REFUNDED = "refunded",
  FAILED = "failed",
  SUCCEEDED = "succeeded",
}

enum PAYMENT_METHOD {
  COD = "cod",
  STRIPE = "stripe",
}

enum PAYMENT_STATUS {
  UNPAID = "unpaid",
  PAID = "paid",
  FAILED = "failed",
  REFUNDED = "refunded",
}

enum SHIPPING_STATUS {
  UNSHIPPED = "unshipped",
  SHIPPED = "shipped",
  DELIVERED = "delivered",
  RETURNED = "returned",
}

export { ORDER_STATUS, PAYMENT_METHOD, PAYMENT_STATUS, SHIPPING_STATUS };
