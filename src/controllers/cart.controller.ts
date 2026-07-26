import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import * as cartService from "../services/cart.service.js";
import { ApiError } from "../utils/apiError.js";

export const getCart = asyncHandler(async (req: Request, res: Response) => {
  const cart = await cartService.getCart(req.user!.id);
  return res
    .status(200)
    .json({ success: true, data: { item: cart.items, total: cart.total } });
});

export const addToCart = asyncHandler(async (req: Request, res: Response) => {
  const cart = await cartService.addToCart(req.user!.id, req.body);
  return res
    .status(201)
    .json({ success: true, data: { message: "Product added to cart", cart } });
});

export const removeFromCart = asyncHandler(
  async (req: Request, res: Response) => {
    const productId = req.params.productId;
    if (typeof productId !== "string" || productId.length === 0)
      throw new ApiError(400, "Product ID is required");

    const cart = await cartService.removeFromCart(req.user!.id, productId);
    return res
      .status(200)
      .json({ success: true, data: { message: "Product removed from cart" } });
  },
);

export const clearCart = asyncHandler(async (req: Request, res: Response) => {
  const result = await cartService.clearCart(req.user!.id);
  return res
    .status(200)
    .json({ success: true, data: { message: result.message } });
});

export const updateCartItem = asyncHandler(
  async (req: Request, res: Response) => {
    const productId = req.params.productId;
    if (typeof productId !== "string" || productId.length === 0)
      throw new ApiError(400, "Product ID is required");

        const { quantity } = req.body;

    const cart = await cartService.updateCartItem(
      req.user!.id,
      productId,
      quantity,
    );
    return res.status(200).json({
      success: true,
      data: { message: "Cart updated successfully", cart },
    });
  },
);
