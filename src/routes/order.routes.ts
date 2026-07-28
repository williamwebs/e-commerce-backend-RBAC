import { Router } from "express";
import { authenticate } from "../middlewares/authenticate.middleware.js";
import { createOrder, getOrderById, getSellerOrders, getUserOrders } from "../controllers/order.controller.js";
import { validate } from "../middlewares/validate.middleware.js";
import { createOrderSchema } from "../validators/order.validator.js";
import { authorize } from "../middlewares/authorize.middleware.js";

const orderRouter = Router();

orderRouter.get("/", authenticate, authorize("BUYER"), getUserOrders)
orderRouter.get("/seller/mine", authenticate, authorize("SELLER"), getSellerOrders)
orderRouter.get("/:orderId", authenticate, getOrderById);
orderRouter.post("/", authenticate, validate(createOrderSchema), createOrder)

export default orderRouter;
