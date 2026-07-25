import { Router } from "express";
import { authenticate } from "../middlewares/authenticate.middleware.js";
import { authorize } from "../middlewares/authorize.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { createCategory, deleteCategory, getCategories, getCategoryById, updateCategory } from "../controllers/category.controller.js";
import { categorySchema, updateCategorySchema } from "../validators/category.validator.js";

const categoryRouter = Router();

categoryRouter.get("/", getCategories)
categoryRouter.get("/:id", getCategoryById)
categoryRouter.post("/",authenticate, authorize("ADMIN"), validate(categorySchema), createCategory)
categoryRouter.patch("/:id",authenticate, authorize( "ADMIN"), validate(updateCategorySchema), updateCategory)
categoryRouter.delete("/:id",authenticate, authorize( "ADMIN"), deleteCategory)

export default categoryRouter;
