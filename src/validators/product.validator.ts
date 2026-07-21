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

export type ProductInput = z.infer<typeof productSchema>["body"];
export type UpdateProductInput = z.infer<typeof updateProductSchema>["body"];
