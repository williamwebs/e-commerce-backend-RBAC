import { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler.js";
import * as categoryService from "../services/category.service.js";
import { ApiError } from "../utils/apiError.js";

export const getCategories = asyncHandler(
  async (req: Request, res: Response) => {
    const categories = await categoryService.getCategories();
    return res.status(200).json({ success: true, data: { categories } });
  },
);

export const getCategoryById = asyncHandler(
  async (req: Request, res: Response) => {
    const id = req.params.id;
    if (typeof id !== "string" || id.length === 0)
      throw new ApiError(400, "Category ID is required");
    const category = await categoryService.getCategoryById(id);
    return res.status(200).json({
      success: true,
      data: { message: "Category fetched successfully", category },
    });
  },
);

export const createCategory = asyncHandler(
  async (req: Request, res: Response) => {
    const category = await categoryService.createCategory(req.body);
    return res.status(201).json({
      success: true,
      data: { message: "Category created successfully", category },
    });
  },
);

export const updateCategory = asyncHandler(
  async (req: Request, res: Response) => {
    const id = req.params.id;
    if (typeof id !== "string" || id.length === 0)
      throw new ApiError(400, "Category ID is required");
    const category = await categoryService.updateCategory(id, req.body);
    return res.status(200).json({
      success: true,
      data: { message: "Category updated successfully", category },
    });
  },
);

export const deleteCategory = asyncHandler(
  async (req: Request, res: Response) => {
    const id = req.params.id;
    if (typeof id !== "string" || id.length === 0)
      throw new ApiError(400, "Category ID is required");
    const category = await categoryService.deleteCategory(id);
    return res.status(200).json({
      success: true,
      data: { message: "Category deleted successfully" },
    });
  },
);
