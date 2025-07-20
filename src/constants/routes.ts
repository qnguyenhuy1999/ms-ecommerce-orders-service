const ORDER_URL = {
  ORDERS: "",
  ORDER_DETAIL: "/:orderId",
  CURRENT_USER_ORDERS: "/user",
  USER_ORDERS: "/user/:userId",
  CANCEL_ORDER: "/:orderId/cancel",
  DELETE_ORDER: "/:orderId/delete",
  UPDATE_ORDER_STATUS: "/:orderId/status",
  REFUND_ORDER: "/:orderId/refund",
  WEBHOOK_STRIPE: "/webhooks/stripe",
};

export { ORDER_URL };
