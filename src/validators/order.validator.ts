import z from "zod";

export const createOrderSchema = z.object({
  body: z.object({
    deliveryAddress: z.string(),
  }),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>["body"];
