import z from "zod";

export const addToWishlistSchema = z.object({
  body: z.object({
    productId: z.string(),
  }),
});

export const createWishlistSchema = z.object({
  body: z.object({
    name: z.string(),
    note: z.string().optional(),
  }),
});

export type AddToWishlistInput = z.infer<typeof addToWishlistSchema>["body"];
export type CreateWishlistInput = z.infer<typeof createWishlistSchema>["body"];
