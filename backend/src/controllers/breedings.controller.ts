import type { Request, Response } from "express";
import type { SearchBreedingsQuery, UpdateBreedingInput } from "@pet-finder/shared";
import * as breedingService from "../services/breeding.service";
import { asyncHandler } from "../utils/asyncHandler";
import { HttpStatus } from "../utils/httpStatus";
import { toPublicBreeding, toPublicBreedingPage } from "../utils/publicBreeding";
import { toPublicImage } from "../utils/publicImage";
import { getUploadedFiles } from "../utils/uploadedFiles";

export const searchBreedings = asyncHandler(async (req: Request, res: Response) => {
  const query = req.query as unknown as SearchBreedingsQuery;
  res.status(HttpStatus.OK).json(await breedingService.searchBreedings(query));
});

export const getBreeding = asyncHandler(async (req: Request, res: Response) => {
  const breeding = await breedingService.getVisibleBreedingPage(req.params.id, req.user);
  res.status(HttpStatus.OK).json({ breeding: toPublicBreedingPage(breeding) });
});

export const getMyBreeding = asyncHandler(async (req: Request, res: Response) => {
  const breeding = await breedingService.getBreedingPage(req.breeding!.id, { includeInactiveOffers: true });
  res.status(HttpStatus.OK).json({ breeding: toPublicBreedingPage(breeding) });
});

export const updateMyBreeding = asyncHandler(async (req: Request, res: Response) => {
  const input = req.body as UpdateBreedingInput;
  const breeding = await breedingService.updateBreeding(req.breeding!.id, input);
  res.status(HttpStatus.OK).json({ breeding: toPublicBreeding(breeding) });
});

export const uploadMyImages = asyncHandler(async (req: Request, res: Response) => {
  const images = await breedingService.addGalleryImages(req.breeding!.id, getUploadedFiles(req));
  res.status(HttpStatus.CREATED).json({ images: images.map(toPublicImage) });
});

export const uploadMyLogo = asyncHandler(async (req: Request, res: Response) => {
  const breeding = await breedingService.replaceLogo(req.breeding!, getUploadedFiles(req));
  res.status(HttpStatus.OK).json({ breeding: toPublicBreeding(breeding) });
});

export const deleteMyLogo = asyncHandler(async (req: Request, res: Response) => {
  const breeding = await breedingService.removeLogo(req.breeding!);
  res.status(HttpStatus.OK).json({ breeding: toPublicBreeding(breeding) });
});
