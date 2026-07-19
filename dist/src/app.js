import express from "express";
import { PORT, CORS_ORIGIN } from "./config/env.js";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import cors from "cors";
const app = express();
app.set("trust proxy", 1);
app.use(express.json());
app.use(helmet());
app.use(cookieParser());
app.use(cors({
    origin: (CORS_ORIGIN || "").split(",").filter(Boolean),
    credentials: true,
}));
app.get("/health", (_req, res) => res.json({ ok: true }));
app.use((_req, res) => res.status(404).json({ error: "Not found" }));
app.listen(PORT, () => {
    console.log(`ecommerce-api listening to localhost:${PORT}`);
});
export default app;
