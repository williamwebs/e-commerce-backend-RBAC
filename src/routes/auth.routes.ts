import { Router } from "express";
import { refresh, signin, signup } from "../controllers/auth.controller.js";
import { validate } from "../middlewares/validate.middleware.js";
import { signinSchema, signupSchema } from "../validators/auth.validator.js";
import {
  loginRateLimiter,
  sigupRateLimiter,
} from "../middlewares/rateLimit.js";

const authRouter = Router();

authRouter.post("/signup", sigupRateLimiter, validate(signupSchema), signup);
authRouter.post("/signin", loginRateLimiter, validate(signinSchema), signin);
authRouter.post("/refresh", refresh);

export default authRouter;
