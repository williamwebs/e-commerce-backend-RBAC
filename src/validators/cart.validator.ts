import z from "zod";

export const addTocartSchema = z.object({
  body: z.object({
    productId: z.string(),
    quantity: z.coerce.number().min(0, "Quanity must be greater than zero"),
  }),
});

export const updateCartItemSchema = z.object({
  body: addTocartSchema.shape.body.partial(),
});

export type AddToCartInput = z.infer<typeof addTocartSchema>["body"]
