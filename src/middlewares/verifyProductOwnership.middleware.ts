import { NextFunction, Request, Response } from "express";
import { prisma } from "../lib/prisma.js";
import { ApiError } from "../utils/apiError.js";

export const verifyProductOwnership = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const id = req.params.id;
  if (typeof id !== "string" || id.length === 0) {
    return next(new ApiError(400, "Product ID is required"));
  }
  const product = await prisma.product.findUnique({
    where: { id },
  });

  if (!product) return next(new ApiError(404, "Product not found"));

  const isOwner = req.user?.id === product.sellerId;
  const isAdmin = req.user?.role === "ADMIN";

  if (!isOwner && !isAdmin)
    return next(
      new ApiError(403, "You do not have permission to modify this product"),
    );

  req.product = product;

  next();
};
