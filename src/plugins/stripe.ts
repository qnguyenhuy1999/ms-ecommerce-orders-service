import Stripe from "stripe";

import { thirdPartyConfig } from "@config";

export const stripe = new Stripe(thirdPartyConfig.STRIPE.secretKey, {
  apiVersion: "2025-06-30.basil",
  typescript: true,
});
