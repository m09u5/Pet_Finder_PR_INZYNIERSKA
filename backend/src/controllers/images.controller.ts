import type { Request, Response } from "express";
import * as imageService from "../services/image.service";
import { asyncHandler } from "../utils/asyncHandler";
import { HttpStatus } from "../utils/httpStatus";

export const deleteImage = asyncHandler(async (req: Request, res: Response) => {
  await imageService.deleteOwnedImage(req.params.id, req.breeding!.id);
  res.status(HttpStatus.NO_CONTENT).send();
});
