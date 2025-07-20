import express, { Request, Response } from "express";

import { ORDER_URL } from "@constants";
import { orderController } from "@controllers";
import { validateRequest } from "@middlewares";
import { ICreateOrderResponse, IOrder, IRefundResponse, IResponseService, IStripeWebhookResponse } from "@models";
import {
  createOrderSchema,
  orderParamSchema,
  refundOrderBodySchema,
  stripeWebhookHeaderSchema,
  updateOrderStatusBodySchema,
  userOrdersParamSchema,
} from "@validations";

const router = express.Router();

router.post(ORDER_URL.ORDERS, validateRequest(createOrderSchema), (req: Request, res: Response<IResponseService<ICreateOrderResponse | null>>) => {
  orderController.createOrder(req, res);
});

router.get(ORDER_URL.ORDER_DETAIL, validateRequest(orderParamSchema), (req: Request, res: Response<IResponseService<IOrder | null>>) => {
  orderController.getOrderDetail(req, res);
});

router.get(ORDER_URL.CURRENT_USER_ORDERS, (req: Request, res: Response<IResponseService<IOrder[] | null>>) => {
  orderController.getUserOrders(req, res);
});

router.get(ORDER_URL.USER_ORDERS, validateRequest(userOrdersParamSchema), (req: Request, res: Response<IResponseService<IOrder[] | null>>) => {
  orderController.getUserOrders(req, res);
});

router.put(ORDER_URL.CANCEL_ORDER, validateRequest(orderParamSchema), (req: Request, res: Response<IResponseService<IOrder | null>>) => {
  orderController.cancelOrder(req, res);
});

router.post(
  ORDER_URL.WEBHOOK_STRIPE,
  express.raw({ type: "application/json" }),
  validateRequest(stripeWebhookHeaderSchema),
  (req: Request, res: Response<IResponseService<IStripeWebhookResponse | null>>) => {
    orderController.handleStripeWebhook(req, res);
  }
);

router.put(
  ORDER_URL.UPDATE_ORDER_STATUS,
  validateRequest(updateOrderStatusBodySchema),
  (req: Request, res: Response<IResponseService<IOrder | null>>) => {
    orderController.updateOrderStatus(req, res);
  }
);

router.post(
  ORDER_URL.REFUND_ORDER,
  validateRequest(refundOrderBodySchema),
  (req: Request, res: Response<IResponseService<IRefundResponse | null>>) => {
    orderController.refundOrder(req, res);
  }
);

export default router;
