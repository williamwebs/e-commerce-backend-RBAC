import { Router } from "express";
import { refresh, signin, signup } from "../controllers/auth.controller.js";
import { validate } from "../middlewares/validate.middleware.js";
import { refreshToken, signinSchema, signupSchema } from "../validators/auth.validator.js";
import { authenticate } from "../middlewares/authenticate.middleware.js";

const authRouter = Router();

authRouter.post("/signup", validate(signupSchema), signup);
authRouter.post("/signin", validate(signinSchema), signin);
authRouter.post("/refresh", refresh);

export default authRouter;
