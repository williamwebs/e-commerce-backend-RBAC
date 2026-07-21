import { Prisma } from "../../prisma/generated/prisma/client.js";
import { prisma } from "../lib/prisma.js";
import { ApiError } from "../utils/apiError.js";
import {
  ProductInput,
  UpdateProductInput,
} from "../validators/product.validator.js";

// fetch all product irrespective of the seller (BUYER / ADMIN)
export const getProducts = async () => {
  const where:Prisma.ProductWhereInput = {}
  const products = await prisma.product.findMany();
  return products;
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
