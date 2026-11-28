import type { Request, Response } from "express";
import type { ListBreedingsForAdminQuery, UpdateVerificationStatusInput } from "@pet-finder/shared";
import * as breedingService from "../services/breeding.service";
import { asyncHandler } from "../utils/asyncHandler";
import { HttpStatus } from "../utils/httpStatus";
import { toBreedingWithOwner } from "../utils/publicBreeding";

export const listBreedings = asyncHandler(async (req: Request, res: Response) => {
  const query = req.query as unknown as ListBreedingsForAdminQuery;
  const result = await breedingService.listBreedingsForAdmin(query);

  res.status(HttpStatus.OK).json({
    items: result.items.map(toBreedingWithOwner),
    total: result.total,
    page: result.page,
    limit: result.limit,
  });
});

export const updateVerification = asyncHandler(async (req: Request, res: Response) => {
  const input = req.body as UpdateVerificationStatusInput;
  const breeding = await breedingService.setVerificationStatus(req.params.id, input);
  res.status(HttpStatus.OK).json({ breeding: toBreedingWithOwner(breeding) });
});
