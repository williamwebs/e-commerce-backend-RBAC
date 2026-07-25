import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import * as productService from "../services/product.service.js";
import { ApiError } from "../utils/apiError.js";
import { ProductQueryFilters } from "../types/index.js";

export const getProducts = asyncHandler(async (req: Request, res: Response) => {
  const filters = req.query as unknown as ProductQueryFilters;

  const products = await productService.getProducts(filters);
  return res.status(200).json({
    success: true,
    data: { products: products.items, pageInfo: products.pageInfo },
  }); 
});

export const getProductById = asyncHandler(
  async (req: Request, res: Response) => {
    const id = req.params.id;
    if (typeof id !== "string" || id.length === 0)
      throw new ApiError(400, "Product ID is required");
    const product = await productService.getProductById(id);
    return res.status(200).json({
      success: true,
      data: { message: "Product fetched successfully", product },
    });
  },
);

export const createProduct = asyncHandler(
  async (req: Request, res: Response) => {
    const product = await productService.createProduct(req.user!.id, req.body);
    return res.status(201).json({
      success: true,
      data: { message: "Product created successfully", product },
    });
  },
);

export const updateProduct = asyncHandler(
  async (req: Request, res: Response) => {
    const product = await productService.updateProduct(
      req.product!.id,
      req.body,
    );
    return res.status(200).json({
      success: true,
      data: { message: "Product updated successfully", product },
    });
  },
);

export const deleteProduct = asyncHandler(
  async (req: Request, res: Response) => {
    const product = await productService.deleteProduct(req.product!.id);
    return res.status(200).json({
      success: true,
      data: { message: "Product deleted successfully" },
    });
  },
);
