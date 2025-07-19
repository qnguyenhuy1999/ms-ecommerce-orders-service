import { z } from "zod";

import { ORDER_STATUS, PAYMENT_METHOD } from "@enums";

const createOrderSchema = z.object({
  body: z.object({
    userId: z.string().uuid().nonempty(),
    items: z.array(
      z.object({
        skuId: z.string().uuid().nonempty(),
        quantity: z.number().int().min(1),
      })
    ),
    address: z.object({
      street: z.string().min(1),
      city: z.string().min(1),
      state: z.string().min(1),
      zipCode: z.string().min(1),
      country: z.string().min(1),
    }),
    paymentMethod: z.nativeEnum(PAYMENT_METHOD),
  }),
});

const orderParamSchema = z.object({
  params: z.object({
    orderId: z.string().uuid().nonempty(),
  }),
});

const userOrdersParamSchema = z.object({
  params: z.object({
    userId: z.string().uuid().nonempty(),
  }),
});

const updateOrderStatusBodySchema = z.object({
  body: z.object({
    status: z.nativeEnum(ORDER_STATUS),
    note: z.string().optional(),
  }),
});

const refundOrderBodySchema = z.object({
  body: z.object({
    reason: z.string().optional(),
    partialAmount: z.number().nonnegative().optional(),
  }),
});

const stripeWebhookHeaderSchema = z.object({
  body: z.union([
    z.string(), // raw string body
    z.instanceof(Buffer), // raw buffer body
  ]),
  headers: z.object({
    "stripe-signature": z.string(),
  }),
});

export { createOrderSchema, orderParamSchema, refundOrderBodySchema, stripeWebhookHeaderSchema, updateOrderStatusBodySchema, userOrdersParamSchema };
