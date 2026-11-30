import { Router } from "express";
import { UserRole, listBreedingsForAdminQuerySchema, updateVerificationStatusSchema } from "@pet-finder/shared";
import * as adminController from "../controllers/admin.controller";
import { authenticate } from "../middleware/authenticate";
import { authorize } from "../middleware/authorize";
import { validateBody, validateQuery } from "../middleware/validate";

export const adminRouter = Router();

adminRouter.use(authenticate, authorize(UserRole.ADMIN));

adminRouter.get("/breedings", validateQuery(listBreedingsForAdminQuerySchema), adminController.listBreedings);
adminRouter.patch(
  "/breedings/:id/verification",
  validateBody(updateVerificationStatusSchema),
  adminController.updateVerification,
);
