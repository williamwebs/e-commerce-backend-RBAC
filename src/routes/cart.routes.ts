import { Router } from "express";
import { authenticate } from "../middlewares/authenticate.middleware.js";
import { addToCart, clearCart, getCart, removeFromCart, updateCartItem } from "../controllers/cart.controller.js";
import { validate } from "../middlewares/validate.middleware.js";
import { addTocartSchema, updateCartItemSchema } from "../validators/cart.validator.js";

const cartRouter = Router();

cartRouter.get("/", authenticate, getCart);
cartRouter.post("/", authenticate, validate(addTocartSchema), addToCart)
cartRouter.delete("/:productId", authenticate, removeFromCart)
cartRouter.delete("/", authenticate, clearCart)
cartRouter.patch("/:productId", authenticate, validate(updateCartItemSchema), updateCartItem);

export default cartRouter;
