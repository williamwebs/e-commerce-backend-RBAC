import { z } from "zod";

export const productSchema = z.object({
  body: z.object({
    name: z.string().min(2, "name is required"),
    description: z.string().min(20, "description is required"),
    imageUrl: z.url("invalid URL"),
    sku: z.string(),
    categoryId: z.string().min(1, "categoryId is required"),
    sellerId: z.string().min(1, "sellerId is required"),
    price: z.number().min(1, "price is required"),
    quantity: z.number(),
  }),
});

export type ProductInput = z.infer<typeof productSchema>["body"];
