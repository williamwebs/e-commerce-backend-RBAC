import { Prisma } from "../../prisma/generated/prisma/client.js";
import { prisma } from "../lib/prisma.js";
import { ProductQueryFilters } from "../types/index.js";
import { ApiError } from "../utils/apiError.js";
import {
  ProductInput,
  UpdateProductInput,
} from "../validators/product.validator.js";

export const getProducts = async (filters: ProductQueryFilters) => {
  const { search, categoryId, sellerId, minPrice, maxPrice, sortBy = "createdAt", sortOrder, cursor, limit = 10} = filters;

  const where: Prisma.ProductWhereInput = {};

  if (categoryId) where.categoryId = categoryId;
  if (sellerId) where.sellerId = sellerId;

  // Price Range filter
  if (minPrice !== undefined || maxPrice !== undefined) {
    where.price = {
      gte: minPrice ?? undefined,
      lte: maxPrice ?? undefined,
    };
  }

  // Multi-field search (Name or SKU)
  if (search) {
    where.OR = [
      { name: { contains: search, mode: "insensitive" } },
      { sku: { contains: search, mode: "insensitive" } },
    ];
  }

  const products = await prisma.product.findMany({
    where,
    take: limit + 1,
    cursor: cursor ? { id: cursor } : undefined,
    skip: cursor ? 1 : 0,
    orderBy: [{ [sortBy]: sortOrder }, { id: "asc" }],
  });

  let nextCursor: string | null = null;

  if (products.length > limit) {
    const nextItem = products.pop();
    nextCursor = nextItem?.id ?? null;
  }

  return {
    items: products,
    pageInfo: {
      nextCursor,
      hasNextPage: Boolean(nextCursor),
    },
  };
};

// fetch a product by ID (BUYER/SELLER/ADMIN)
export const getProductById = async (id: string) => {
  if (!id) throw new ApiError(400, "Product ID is required");
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) throw new ApiError(404, "No product wih the ID found");
  return product;
};

export const createProduct = async (sellerId: string, input: ProductInput) => {
  const { categoryId } = input;
  const category = await prisma.productCategory.findUnique({
    where: { id: categoryId },
  });
  if (!category) throw new ApiError(400, "Category not found");
  const newProduct = await prisma.product.create({
    data: {
      ...input,
      sellerId,
    },
  });
  return newProduct;
};

export const updateProduct = async (id: string, input: UpdateProductInput) => {
  if (input.categoryId) {
    const category = await prisma.productCategory.findUnique({
      where: { id: input.categoryId },
    });
    if (!category) throw new ApiError(400, "Category not found");
  }
  const updatedProduct = await prisma.product.update({
    where: { id },
    data: input,
  });

  return updatedProduct;
};

export const deleteProduct = async (id: string) => {
  const deletedProduct = await prisma.product.delete({ where: { id } });
  return deletedProduct;
};
