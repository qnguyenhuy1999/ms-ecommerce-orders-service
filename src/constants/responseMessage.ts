const ERROR_RESPONSE_MESSAGE = {
  serverError: "Internal server error",
  recordNotFound: "Record not found",
  createError: "Create record failed",
  duplicateRecord: "Duplicate record found",
  orderCreated: "Order creation failed",
  orderCancelled: "Order cannot be cancelled",
  orderCancelFailed: "Order cancellation failed",
  orderRefunded: "Order refund failed",
  orderStatusUpdateFailed: "Order status update failed",
  stripeTransactionFound: "No completed Stripe transaction found for this order",
  orderRefundFailed: "Order refund failed",
};

const SUCCESS_RESPONSE_MESSAGE = {
  dataFetchSuccess: "Data fetched successfully",
  createSuccess: "Create record successfully",
  updateSuccess: "Update record successfully",
  deleteSuccess: "Delete record successfully",
  orderCreated: "Order created successfully",
  orderCancelled: "Order cancelled successfully",
  orderUpdatedStatus: "Order status updated successfully",
  webhookReceived: "Webhook received successfully",
  refundSuccess: "Order refunded successfully",
};

export { ERROR_RESPONSE_MESSAGE, SUCCESS_RESPONSE_MESSAGE };
