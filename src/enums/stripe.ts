enum STRIPE_EVENTS {
  PAYMENT_INTENT_CREATED = "payment_intent.created",
  PAYMENT_INTENT_SUCCEEDED = "payment_intent.succeeded",
  PAYMENT_INTENT_PAYMENT_FAILED = "payment_intent.payment_failed",
  PAYMENT_INTENT_CANCELED = "payment_intent.canceled",
  PAYMENT_INTENT_REFUNDED = "payment_intent.refunded",
  CHARGE_SUCCEEDED = "charge.succeeded",
  CHARGE_FAILED = "charge.failed",
  CHARGE_REFUNDED = "charge.refunded",
}

export { STRIPE_EVENTS };
