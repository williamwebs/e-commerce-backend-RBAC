import { z } from "zod";

export const productSchema = z.object({
  body: z.object({
    name: z.string().min(2, "name is required"),
    description: z.string().min(20, "description is required"),
    imageUrl: z.url("invalid URL"),
    sku: z.string().optional(),
    categoryId: z.string().min(1, "categoryId is required"),
    price: z.number().min(1, "price is required"),
    quantity: z.number().min(0, "quantity cannot be negative"),
  }),
});

export const updateProductSchema = z.object({
  body: productSchema.shape.body.partial(),
});

export const getProductsQuerySchema = z.object({
  query: z.object({
    search: z.string().optional(),
    categoryId: z.string().optional(),
    sellerId: z.string().optional(),
    minPrice: z.coerce.number().min(0).optional(),
    maxPrice: z.coerce.number().min(0).optional(),
    sortBy: z.enum(["price", "name", "createdAt"]).default("createdAt"),
    sortOrder: z.enum(["asc" , "desc"]).default("desc"),
    cursor: z.string().optional(),
    limit: z.coerce.number().int().min(1).max(50).default(10),
  }),
});

export type ProductInput = z.infer<typeof productSchema>["body"];
export type UpdateProductInput = z.infer<typeof updateProductSchema>["body"];   
