import express from "express";
import { PORT, CORS_ORIGIN, NODE_ENV } from "./config/env.js";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import cors from "cors";
import { errorMiddleware } from "./middlewares/error.middleware.js";
import morgan from "morgan";
import logger, { logStream } from "./utils/logger.js";
import authRouter from "./routes/auth.routes.js";
import productRouter from "./routes/product.routes.js";
import categoryRouter from "./routes/category.routes.js";
import cartRouter from "./routes/cart.routes.js";
import { defaultRateLimiter } from "./middlewares/rateLimit.js";
import wishlistRouter from "./routes/wishlist.routes.js";
import orderRouter from "./routes/order.routes.js";

const app = express();

// 1. Environment & Proxy configuration
app.set("trust proxy", 1);
const morganFormat = NODE_ENV === "production" ? "combined" : "dev";

// 2. Global Security & Logging Middleware (First line of defense)
app.use(helmet());
app.use(
  cors({
    origin: (CORS_ORIGIN || "").split(",").filter(Boolean),
    credentials: true,
  }),
);
app.use(morgan(morganFormat, { stream: logStream }));

// 3. Request Parsers
app.use(express.json());
app.use(cookieParser());

// 4. Application Routes
app.get("/health", (_req, res) => res.json({ ok: true }));
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/products", productRouter);
app.use("/api/v1/categories", categoryRouter);
app.use("/api/v1/carts", defaultRateLimiter, cartRouter);
app.use("/api/v1/wishlists", defaultRateLimiter, wishlistRouter);
app.use("/api/v1/orders", defaultRateLimiter, orderRouter)

// 5. Fallback Error Handlers
app.use((_req, res) => res.status(404).json({ error: "Not found" }));
app.use(errorMiddleware);

app.listen(PORT, () => {
  logger.info(`ecommerce-api listening to localhost:${PORT}`);
});

export default app;
