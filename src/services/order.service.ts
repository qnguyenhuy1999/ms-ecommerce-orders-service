import { calculateTotalPrice } from "./sku.service";
import { Request } from "express";
import Stripe from "stripe";

import { thirdPartyConfig } from "@config";
import { ERROR_RESPONSE_MESSAGE, SUCCESS_RESPONSE_MESSAGE } from "@constants";
import { orderRepository, prisma, transactionRepository } from "@db-action";
import { EHttpStatusCode, ORDER_STATUS, PAYMENT_STATUS, SHIPPING_STATUS, STRIPE_EVENTS } from "@enums";
import { ICreateOrderResponse, IOrder, IRefundResponse, IResponseService, IStripeWebhookResponse, IUpdateOrderStatusData } from "@models";
import { cacheDel, cacheGet, cacheSet, indexEvent, stripe } from "@plugins";

const createOrder = async (req: Request): Promise<IResponseService<ICreateOrderResponse | null>> => {
  const { user } = req;
  const userId = user?.userId;
  const { items, address, paymentMethod } = req.body as {
    items: { skuId: string; quantity: number }[];
    address: {
      street: string;
      city: string;
      state: string;
      zipCode: string;
      country: string;
    };
    paymentMethod: string;
  };

  try {
    const totalAmount = await calculateTotalPrice(items);

    const result = await prisma.$transaction(async (tx: any) => {
      const createdAddress = await tx.orderAddress.create({ data: address });
      const order = await tx.orders.create({
        data: {
          userId,
          status: ORDER_STATUS.PENDING,
          totalAmount,
          shippingFee: 0,
          paymentMethod,
          paymentStatus: PAYMENT_STATUS.UNPAID,
          shippingStatus: SHIPPING_STATUS.UNSHIPPED,
          addressId: createdAddress.addressId,
        },
      });

      await tx.orderItems.createMany({
        data: items.map((item: any) => ({
          orderId: order.orderId,
          skuId: item.skuId,
          quantity: item.quantity,
          price: item.price,
        })),
      });

      const intent = await stripe.paymentIntents.create({
        amount: totalAmount * 100,
        currency: "usd",
        metadata: { orderId: order.orderId },
      });

      await tx.transactions.create({
        data: {
          orderId: order.orderId,
          amount: totalAmount,
          status: PAYMENT_STATUS.UNPAID,
          paymentMethod,
          transactionRef: intent.id,
        },
      });

      await tx.orderHistory.create({
        data: {
          orderId: order.orderId,
          status: ORDER_STATUS.PENDING,
          note: "Order created",
        },
      });

      await cacheSet(`order:${order.orderId}`, order);
      await indexEvent({
        id: order.orderId,
        document: {
          userId,
          totalAmount,
          status: ORDER_STATUS.PENDING,
          createdAt: new Date().toISOString(),
        },
      });

      // await kafkaProducer.send({
      //   topic: "order.created",
      //   messages: [{ key: order.orderId, value: order }],
      // });

      return { order, clientSecret: intent.client_secret };
    });

    return { status: EHttpStatusCode.OK, data: result, message: SUCCESS_RESPONSE_MESSAGE.orderCreated };
  } catch (err) {
    return { status: EHttpStatusCode.InternalServerError, data: null, message: ERROR_RESPONSE_MESSAGE.orderCreated };
  }
};

const getOrderDetail = async (req: Request): Promise<IResponseService<IOrder | null>> => {
  const { orderId } = req.params;

  const cached = (await cacheGet(`order:${orderId}`)) as IOrder | null;
  if (cached) return { status: EHttpStatusCode.OK, data: cached, message: SUCCESS_RESPONSE_MESSAGE.dataFetchSuccess };

  const order = await orderRepository.getOne({
    where: { orderId },
    include: {
      orderItems: true,
      shippingAddress: true,
      orderHistory: true,
      transactions: true,
    },
  });

  if (!order)
    return {
      status: EHttpStatusCode.NotFound,
      message: ERROR_RESPONSE_MESSAGE.recordNotFound,
      data: null,
    };

  await cacheSet(`order:${orderId}`, order);
  return {
    status: EHttpStatusCode.OK,
    message: SUCCESS_RESPONSE_MESSAGE.dataFetchSuccess,
    data: order,
  };
};

const getUserOrders = async (req: Request): Promise<IResponseService<IOrder[] | null>> => {
  const { user } = req;
  const params = req.params;

  const userId = params?.userId || user?.userId;

  const orders = await orderRepository.getMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });
  return {
    status: EHttpStatusCode.OK,
    data: orders,
    message: SUCCESS_RESPONSE_MESSAGE.dataFetchSuccess,
  };
};

const cancelOrder = async (req: Request): Promise<IResponseService<null>> => {
  const { orderId } = req.params;
  try {
    const order = await orderRepository.getOne({ where: { orderId } });
    if (!order || order.status !== ORDER_STATUS.PENDING) {
      return { status: EHttpStatusCode.BadRequest, data: null, message: ERROR_RESPONSE_MESSAGE.orderCancelled };
    }

    await prisma.$transaction(async (tx: any) => {
      await tx.orders.update({
        where: { orderId },
        data: { status: ORDER_STATUS.CANCELLED },
      });
      await tx.orderHistory.create({
        data: {
          orderId,
          status: ORDER_STATUS.CANCELLED,
          note: "Order cancelled by user",
        },
      });

      // await kafkaProducer.send({
      //   topic: "order.cancelled",
      //   messages: [{ key: orderId, value: JSON.stringify({ orderId }) }],
      // });
    });

    await cacheDel(`order:${orderId}`);
    return { status: EHttpStatusCode.OK, data: null, message: SUCCESS_RESPONSE_MESSAGE.orderCancelled };
  } catch (err) {
    return { status: EHttpStatusCode.InternalServerError, data: null, message: ERROR_RESPONSE_MESSAGE.orderCancelFailed };
  }
};

const processOrderStatusUpdate = async (data: IUpdateOrderStatusData) => {
  const { orderId, orderStatus, paymentStatus, note, transactionRef, paidAt, refundedAt } = data;

  await prisma.$transaction(async (tx) => {
    // Update transaction
    await tx.transactions.updateMany({
      where: { transactionRef },
      data: {
        status: paymentStatus,
        ...(paidAt && { paidAt }),
        ...(refundedAt && { refundedAt }),
      },
    });

    // Update order
    await tx.orders.updateMany({
      where: { transactions: { some: { transactionRef } } },
      data: {
        status: orderStatus,
        paymentStatus,
      },
    });

    // Create history record
    await tx.orderHistory.create({
      data: {
        orderId,
        status: orderStatus,
        note,
      },
    });

    // Clear cache
    await cacheDel(`order:${orderId}`);

    // Kafka message (commented out for now)
    // await kafkaProducer.send({
    //   topic: `order.${orderStatus.toLowerCase()}`,
    //   messages: [{ key: orderId, value: JSON.stringify({ orderId }) }]
    // });
  });

  return { status: EHttpStatusCode.OK, data: { received: true }, message: SUCCESS_RESPONSE_MESSAGE.webhookReceived };
};

const handleStripeWebhook = async (req: Request): Promise<IResponseService<IStripeWebhookResponse | null>> => {
  const body = req.body as string | Buffer<ArrayBufferLike>;
  const sig = req.headers["stripe-signature"] as string | Buffer | Array<string>;
  const WEBHOOK_STATUS_MAPPING = {
    [STRIPE_EVENTS.PAYMENT_INTENT_SUCCEEDED]: {
      orderStatus: ORDER_STATUS.PAID,
      paymentStatus: PAYMENT_STATUS.PAID,
      note: "Stripe payment succeeded",
    },
    [STRIPE_EVENTS.PAYMENT_INTENT_PAYMENT_FAILED]: {
      orderStatus: ORDER_STATUS.CANCELLED,
      paymentStatus: PAYMENT_STATUS.FAILED,
      note: "Stripe payment failed",
    },
    [STRIPE_EVENTS.CHARGE_REFUNDED]: {
      orderStatus: ORDER_STATUS.REFUNDED,
      paymentStatus: PAYMENT_STATUS.REFUNDED,
      note: "Stripe refund processed",
    },
  } as const;

  let event;
  try {
    event = stripe.webhooks.constructEvent(body, sig, thirdPartyConfig.STRIPE.webhookSecret);
  } catch (err: any) {
    return { status: EHttpStatusCode.BadRequest, data: null, message: `Webhook Error: ${err.message}` };
  }

  const eventObject = event.data.object;
  let updateData: IUpdateOrderStatusData | null = null;

  // Determine update data based on event type
  if (event.type === STRIPE_EVENTS.PAYMENT_INTENT_SUCCEEDED) {
    const intent = eventObject as Stripe.PaymentIntent;
    const txRecord = await transactionRepository.getFirst({
      where: { transactionRef: intent.id },
    });
    if (!txRecord) {
      return { status: EHttpStatusCode.BadRequest, data: null, message: "Transaction not found" };
    }
    updateData = {
      orderId: txRecord.orderId,
      ...WEBHOOK_STATUS_MAPPING[event.type],
      transactionRef: intent.id,
      paidAt: new Date(),
    };
  } else if (event.type === STRIPE_EVENTS.PAYMENT_INTENT_PAYMENT_FAILED) {
    const intent = eventObject as Stripe.PaymentIntent;
    updateData = {
      orderId: intent.metadata?.orderId || "unknown",
      ...WEBHOOK_STATUS_MAPPING[event.type],
      transactionRef: intent.id,
    };
  } else if (event.type === STRIPE_EVENTS.CHARGE_REFUNDED) {
    const charge = eventObject as Stripe.Charge;
    updateData = {
      orderId: charge.metadata?.orderId || "unknown",
      ...WEBHOOK_STATUS_MAPPING[event.type],
      transactionRef: charge.payment_intent as string,
      refundedAt: new Date(),
    };
  }

  // Process the update if we have valid data
  if (updateData) {
    await processOrderStatusUpdate(updateData);
  }

  return { status: EHttpStatusCode.OK, data: { received: true }, message: SUCCESS_RESPONSE_MESSAGE.webhookReceived };
};

const updateOrderStatus = async (req: Request): Promise<IResponseService<null>> => {
  const { orderId } = req.params;
  const { status, note } = req.body;

  try {
    const order = await orderRepository.getOne({ where: { orderId } });
    if (!order) return { status: EHttpStatusCode.NotFound, data: null, message: ERROR_RESPONSE_MESSAGE.recordNotFound };

    await prisma.$transaction(async (tx: any) => {
      await tx.orders.update({
        where: { orderId },
        data: { status },
      });

      await tx.orderHistory.create({
        data: {
          orderId,
          status,
          note: note || `Admin changed status to ${status}`,
        },
      });

      // await kafkaProducer.send({
      //   topic: "order.status_updated",
      //   messages: [{ key: orderId, value: JSON.stringify({ orderId, status }) }],
      // });
    });

    await cacheDel(`order:${orderId}`);
    return { status: EHttpStatusCode.OK, data: null, message: SUCCESS_RESPONSE_MESSAGE.orderUpdatedStatus };
  } catch (err) {
    return { status: EHttpStatusCode.InternalServerError, data: null, message: ERROR_RESPONSE_MESSAGE.orderStatusUpdateFailed };
  }
};

const refundOrder = async (req: Request): Promise<IResponseService<IRefundResponse | null>> => {
  const { orderId } = req.params;
  const { reason, partialAmount } = req.body;

  try {
    const transaction = await transactionRepository.getFirst({ where: { orderId } });
    if (!transaction || !transaction.transactionRef) {
      return { status: EHttpStatusCode.BadRequest, data: null, message: ERROR_RESPONSE_MESSAGE.stripeTransactionFound };
    }

    const refund = await stripe.refunds.create({
      payment_intent: transaction.transactionRef,
      amount: partialAmount ? Math.floor(partialAmount * 100) : undefined,
      reason: reason || undefined,
    });

    await prisma.$transaction(async (tx: any) => {
      await tx.transactions.update({
        where: { transactionId: transaction.transactionId },
        data: {
          status: PAYMENT_STATUS.REFUNDED,
          refundedAt: new Date(),
        },
      });

      await tx.orders.update({
        where: { orderId },
        data: {
          status: ORDER_STATUS.REFUNDED,
          paymentStatus: PAYMENT_STATUS.REFUNDED,
        },
      });

      await tx.orderHistory.create({
        data: {
          orderId,
          status: ORDER_STATUS.REFUNDED,
          note: reason || "Refunded via admin panel",
        },
      });

      // await kafkaProducer.send({
      //   topic: "order.refunded",
      //   messages: [{ key: orderId, value: JSON.stringify({ orderId, refundId: refund.id }) }],
      // });
    });

    await cacheDel(`order:${orderId}`);
    return {
      status: EHttpStatusCode.OK,
      data: { refundId: refund.id, status: ORDER_STATUS.REFUNDED },
      message: SUCCESS_RESPONSE_MESSAGE.refundSuccess,
    };
  } catch (err) {
    return { status: EHttpStatusCode.InternalServerError, data: null, message: ERROR_RESPONSE_MESSAGE.orderRefundFailed };
  }
};

export { cancelOrder, createOrder, getOrderDetail, getUserOrders, handleStripeWebhook, refundOrder, updateOrderStatus };
