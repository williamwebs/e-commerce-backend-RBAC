import { prisma } from "../lib/prisma.js";
import { ApiError } from "../utils/apiError.js";
import { generateSlug } from "../utils/slug.js";
import {
  CategoryInput,
  UpdateCategoryInput,
} from "../validators/category.validator.js";

export const getCategories = async () => {
  const categories = await prisma.productCategory.findMany();
  return categories;
};

export const getCategoryById = async (id: string) => {
  if (!id) throw new ApiError(400, "Product category is required");
  const category = await prisma.productCategory.findUnique({ where: { id } });
  if (!category) throw new ApiError(404, "No category wih the ID found");
  return category;
};

export const createCategory = async (input: CategoryInput) => {
  const { name, description, imageUrl } = input;
  const slug = generateSlug(name);
  const newCategory = await prisma.productCategory.create({
    data: {
      name,
      description,
      imageUrl,
      slug,
    },
  });
  return newCategory;
};

export const updateCategory = async (
  id: string,
  input: UpdateCategoryInput,
) => {
  const updateCategory = await prisma.productCategory.update({
    where: { id },
    data: { ...input },
  });

  return updateCategory;
};

export const deleteCategory = async (id: string) => {
  const deletedCategory = await prisma.productCategory.delete({
    where: { id },
  });
  return deletedCategory;
};
