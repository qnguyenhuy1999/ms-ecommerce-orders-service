import { Request, Response } from "express";

import { ICreateOrderResponse, IOrder, IRefundResponse, IResponseService, IStripeWebhookResponse } from "@models";
import { orderService } from "@services";

const createOrder = async (req: Request, res: Response<IResponseService<ICreateOrderResponse | null>>) => {
  const data = await orderService.createOrder(req);
  res.status(data.status).json(data);
};

const getOrderDetail = async (req: Request, res: Response<IResponseService<IOrder | null>>) => {
  const data = await orderService.getOrderDetail(req);
  res.status(data.status).json(data);
};

const getUserOrders = async (req: Request, res: Response<IResponseService<IOrder[] | null>>) => {
  const data = await orderService.getUserOrders(req);
  res.status(data.status).json(data);
};

const cancelOrder = async (req: Request, res: Response<IResponseService<null>>) => {
  const data = await orderService.cancelOrder(req);
  res.status(data.status).json(data);
};

const handleStripeWebhook = async (req: Request, res: Response<IResponseService<IStripeWebhookResponse | null>>) => {
  const data = await orderService.handleStripeWebhook(req);
  res.status(data.status).json(data);
};

const updateOrderStatus = async (req: Request, res: Response<IResponseService<null>>) => {
  const data = await orderService.updateOrderStatus(req);
  res.status(data.status).json(data);
};

const refundOrder = async (req: Request, res: Response<IResponseService<IRefundResponse | null>>) => {
  const data = await orderService.refundOrder(req);
  res.status(data.status).json(data);
};

export { cancelOrder, createOrder, getOrderDetail, getUserOrders, handleStripeWebhook, refundOrder, updateOrderStatus };
