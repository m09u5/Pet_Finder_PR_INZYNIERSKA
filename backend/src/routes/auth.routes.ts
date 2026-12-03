import { Router } from "express";
import rateLimit from "express-rate-limit";
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resendVerificationSchema,
  resetPasswordSchema,
  verifyEmailQuerySchema,
} from "@pet-finder/shared";
import { env } from "../config/env";
import * as authController from "../controllers/auth.controller";
import { parseJsonBody } from "../middleware/parseJsonBody";
import { uploadLogo } from "../middleware/upload";
import { validateBody, validateQuery } from "../middleware/validate";
import { TooManyRequestsError } from "../utils/AppError";

export const authRouter = Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: env.AUTH_RATE_LIMIT,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, _res, next) => {
    next(new TooManyRequestsError("Zbyt wiele prób, spróbuj ponownie za kilka minut", "TOO_MANY_REQUESTS"));
  },
});

authRouter.post(
  "/register",
  authLimiter,
  uploadLogo,
  parseJsonBody("account"),
  validateBody(registerSchema),
  authController.register,
);
authRouter.post("/login", authLimiter, validateBody(loginSchema), authController.login);
authRouter.post("/logout", authController.logout);
authRouter.post("/refresh", authController.refresh);
authRouter.get("/verify-email", validateQuery(verifyEmailQuerySchema), authController.verifyEmail);
authRouter.post(
  "/resend-verification",
  authLimiter,
  validateBody(resendVerificationSchema),
  authController.resendVerification,
);
authRouter.post("/forgot-password", authLimiter, validateBody(forgotPasswordSchema), authController.forgotPassword);
authRouter.post("/reset-password", authLimiter, validateBody(resetPasswordSchema), authController.resetPassword);
