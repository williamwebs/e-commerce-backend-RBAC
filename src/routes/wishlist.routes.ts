import { Router } from "express";
import { authenticate } from "../middlewares/authenticate.middleware.js";
import { addToWishlist, createWishlist, deleteWishlist, getWishlistById, getWishlists, removeFromWishlist } from "../controllers/wishlist.controller.js";
import { validate } from "../middlewares/validate.middleware.js";
import { addToWishlistSchema, createWishlistSchema } from "../validators/wishlist.validator.js";

const wishlistRouter = Router();

wishlistRouter.get("/", authenticate, getWishlists)
wishlistRouter.get("/:id", authenticate, getWishlistById)
wishlistRouter.post("/", authenticate, validate(createWishlistSchema), createWishlist)
wishlistRouter.post("/:wishlistId/items", authenticate, validate(addToWishlistSchema), addToWishlist)
wishlistRouter.delete("/:wishlistId/:productId", authenticate, removeFromWishlist);
wishlistRouter.delete("/:wishlistId", authenticate, deleteWishlist);

export default wishlistRouter;
