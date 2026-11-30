import type { NextFunction, Request, Response } from "express";
import { breedingRepository } from "../config/repositories";
import { asyncHandler } from "../utils/asyncHandler";
import { requireVerified } from "../utils/validators/breeding.validators";
import { requireFound } from "../utils/validators/found.validators";

export const attachBreeding = asyncHandler(async (req: Request, _res: Response, next: NextFunction) => {
  req.breeding = requireFound(
    await breedingRepository.findByOwnerId(req.user!.id),
    "Nie znaleziono hodowli",
    "BREEDING_NOT_FOUND",
  );
  next();
});

export const attachBreedingIfPresent = asyncHandler(async (req: Request, _res: Response, next: NextFunction) => {
  if (req.user?.role === "BREEDER") {
    req.breeding = (await breedingRepository.findByOwnerId(req.user.id)) ?? undefined;
  }
  next();
});

export const requireVerifiedBreeding = asyncHandler(async (req: Request, _res: Response, next: NextFunction) => {
  req.breeding = requireVerified(await breedingRepository.findByOwnerId(req.user!.id));
  next();
});
