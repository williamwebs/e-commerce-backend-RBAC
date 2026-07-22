import { Router } from "express";
import { createProduct, deleteProduct, getProductById, getProducts, updateProduct } from "../controllers/product.controller.js";
import { authenticate } from "../middlewares/authenticate.middleware.js";
import { authorize } from "../middlewares/authorize.middleware.js";
import { verifyProductOwnership } from "../middlewares/verifyProductOwnership.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { getProductsQuerySchema, productSchema, updateProductSchema } from "../validators/product.validator.js";

const productRouter = Router();

productRouter.get("/", validate(getProductsQuerySchema), getProducts)
productRouter.get("/:id", getProductById)
productRouter.post("/",authenticate, authorize("SELLER", "ADMIN"), validate(productSchema), createProduct)
productRouter.patch("/:id",authenticate, authorize("SELLER", "ADMIN"), validate(updateProductSchema), verifyProductOwnership, updateProduct)
productRouter.delete("/:id",authenticate, authorize("SELLER", "ADMIN"), verifyProductOwnership, deleteProduct)

export default productRouter;
