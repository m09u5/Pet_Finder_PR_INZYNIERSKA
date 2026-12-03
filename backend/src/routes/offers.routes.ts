import { Router } from "express";
import { UserRole, createOfferSchema, updateOfferSchema } from "@pet-finder/shared";
import * as offersController from "../controllers/offers.controller";
import { authenticate, authenticateIfPresent } from "../middleware/authenticate";
import { authorize } from "../middleware/authorize";
import { requireVerifiedBreeding } from "../middleware/breeding";
import { parseJsonField } from "../middleware/parseJsonField";
import { uploadImages } from "../middleware/upload";
import { validateBody } from "../middleware/validate";

export const offersRouter = Router();

const verifiedBreeder = [authenticate, authorize(UserRole.BREEDER), requireVerifiedBreeding];

offersRouter.get("/:id", authenticateIfPresent, offersController.getOffer);
offersRouter.post(
  "/",
  verifiedBreeder,
  uploadImages,
  parseJsonField("offer"),
  validateBody(createOfferSchema),
  offersController.createOffer,
);
offersRouter.put("/:id", verifiedBreeder, validateBody(updateOfferSchema), offersController.updateOffer);
offersRouter.delete("/:id", verifiedBreeder, offersController.deactivateOffer);
offersRouter.post("/:id/images", verifiedBreeder, uploadImages, offersController.uploadOfferImages);
