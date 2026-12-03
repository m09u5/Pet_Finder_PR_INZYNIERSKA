import type { Request, Response } from "express";
import type { CreateOfferInput, UpdateOfferInput } from "@pet-finder/shared";
import * as offerService from "../services/offer.service";
import { asyncHandler } from "../utils/asyncHandler";
import { HttpStatus } from "../utils/httpStatus";
import { toPublicImage } from "../utils/publicImage";
import { toPublicOfferDetails } from "../utils/publicOffer";
import { getUploadedFiles } from "../utils/uploadedFiles";

export const getOffer = asyncHandler(async (req: Request, res: Response) => {
  const offer = await offerService.getVisibleOffer(req.params.id, req.user);
  res.status(HttpStatus.OK).json({ offer: toPublicOfferDetails(offer) });
});

export const createOffer = asyncHandler(async (req: Request, res: Response) => {
  const input = req.body as CreateOfferInput;
  const offer = await offerService.createOffer(req.breeding!.id, input, getUploadedFiles(req));
  res.status(HttpStatus.CREATED).json({ offer: toPublicOfferDetails(offer) });
});

export const updateOffer = asyncHandler(async (req: Request, res: Response) => {
  const input = req.body as UpdateOfferInput;
  const offer = await offerService.updateOffer(req.params.id, req.breeding!.id, input);
  res.status(HttpStatus.OK).json({ offer: toPublicOfferDetails(offer) });
});

export const deactivateOffer = asyncHandler(async (req: Request, res: Response) => {
  await offerService.deactivateOffer(req.params.id, req.breeding!.id);
  res.status(HttpStatus.NO_CONTENT).send();
});

export const uploadOfferImages = asyncHandler(async (req: Request, res: Response) => {
  const images = await offerService.addOfferImages(req.params.id, req.breeding!.id, getUploadedFiles(req));
  res.status(HttpStatus.CREATED).json({ images: images.map(toPublicImage) });
});
