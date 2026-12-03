import { Router } from "express";
import { UserRole, searchBreedingsQuerySchema, updateBreedingSchema } from "@pet-finder/shared";
import * as breedingsController from "../controllers/breedings.controller";
import { authenticate, authenticateIfPresent } from "../middleware/authenticate";
import { authorize } from "../middleware/authorize";
import { attachBreeding, requireVerifiedBreeding } from "../middleware/breeding";
import { uploadImages, uploadLogo } from "../middleware/upload";
import { validateBody, validateQuery } from "../middleware/validate";

export const breedingsRouter = Router();

const ownBreeding = [authenticate, authorize(UserRole.BREEDER), attachBreeding];

breedingsRouter.get("/", validateQuery(searchBreedingsQuerySchema), breedingsController.searchBreedings);
breedingsRouter.get("/me", ownBreeding, breedingsController.getMyBreeding);
breedingsRouter.patch("/me", ownBreeding, validateBody(updateBreedingSchema), breedingsController.updateMyBreeding);
breedingsRouter.post("/me/logo", ownBreeding, uploadLogo, breedingsController.uploadMyLogo);
breedingsRouter.delete("/me/logo", ownBreeding, breedingsController.deleteMyLogo);
breedingsRouter.post(
  "/me/images",
  authenticate,
  authorize(UserRole.BREEDER),
  requireVerifiedBreeding,
  uploadImages,
  breedingsController.uploadMyImages,
);
breedingsRouter.get("/:id", authenticateIfPresent, breedingsController.getBreeding);
