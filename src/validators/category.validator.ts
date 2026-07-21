import z from "zod";

export const categorySchema = z.object({
  body: z.object({
    name: z.string().min(3, "Category name is required"),
    description: z.string().min(10, "Category description is required").optional(),
    imageUrl: z.url("Image URL must be a valid url")
  }),
});

export const updateCategorySchema = z.object({
    body: categorySchema.shape.body.partial()
})

export type CategoryInput = z.infer<typeof categorySchema>["body"]
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>["body"]