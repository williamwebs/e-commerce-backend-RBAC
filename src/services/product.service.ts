import { prisma } from "../lib/prisma.js";
import { ApiError } from "../utils/apiError.js";
import { ProductInput } from "../validators/product.validator.js";

// fetch all product irrespective of the seller (BUYER / ADMIN)
export const getProducts = async () => {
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

export const createProduct = async (input: ProductInput) => {};
export const updateProduct = async () => {};
export const deleteProduct = async () => {};
