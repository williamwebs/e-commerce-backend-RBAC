import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import * as orderService from "../services/order.service.js";
import { ApiError } from "../utils/apiError.js";

export const getUserOrders = asyncHandler(
  async (req: Request, res: Response) => {
    const orders = await orderService.getUserOrders(req.user!.id);

    return res.status(200).json({
      success: true,
      data: { message: "Order fetched successfully", orders },
    });
  },
);

export const getSellerOrders = asyncHandler(
  async (req: Request, res: Response) => {
    const orders = await orderService.getSellerOrders(req.user!.id);
    return res.status(200).json({
      success: true,
      data: { message: "Order fetched successfully", orders },
    });
  },
);

export const getOrderById = asyncHandler(
  async (req: Request, res: Response) => {
    const orderId = req.params.orderId;
    if (typeof orderId !== "string" || orderId.length === 0)
      throw new ApiError(400, "Order ID is required");
    const orders = await orderService.getOrderById(orderId, req.user!);

    return res.status(200).json({
      success: true,
      data: { message: "Order fetched successfully", orders },
    });
  },
);

export const createOrder = asyncHandler(async (req: Request, res: Response) => {
  const newOrder = await orderService.createOrder(req.user!.id, req.body);

  return res.status(201).json({
    success: true,
    data: { message: "Order created successfully", orders: newOrder },
  });
});
