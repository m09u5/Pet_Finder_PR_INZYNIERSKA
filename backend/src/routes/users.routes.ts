import { Router } from "express";
import { UserRole, becomeBreederSchema, updateProfileSchema } from "@pet-finder/shared";
import * as usersController from "../controllers/users.controller";
import { authenticate } from "../middleware/authenticate";
import { authorize } from "../middleware/authorize";
import { parseJsonBody } from "../middleware/parseJsonBody";
import { uploadLogo } from "../middleware/upload";
import { validateBody } from "../middleware/validate";

export const usersRouter = Router();

usersRouter.get("/me", authenticate, usersController.getMe);
usersRouter.patch("/me", authenticate, validateBody(updateProfileSchema), usersController.updateMe);
usersRouter.delete("/me", authenticate, usersController.deleteMe);
usersRouter.post(
  "/me/breeding",
  authenticate,
  authorize(UserRole.CUSTOMER),
  uploadLogo,
  parseJsonBody("breeding"),
  validateBody(becomeBreederSchema),
  usersController.becomeBreeder,
);
