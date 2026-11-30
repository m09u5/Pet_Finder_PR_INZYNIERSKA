import type { Request, Response } from "express";
import type { BecomeBreederInput, UpdateProfileInput } from "@pet-finder/shared";
import * as userService from "../services/user.service";
import { asyncHandler } from "../utils/asyncHandler";
import { clearAuthCookies, setAuthCookies } from "../utils/cookies";
import { HttpStatus } from "../utils/httpStatus";
import { toPublicUser } from "../utils/publicUser";
import { getUploadedFiles } from "../utils/uploadedFiles";

export const getMe = asyncHandler(async (req: Request, res: Response) => {
  const user = await userService.getUserById(req.user!.id);
  res.status(HttpStatus.OK).json({ user: toPublicUser(user) });
});

export const updateMe = asyncHandler(async (req: Request, res: Response) => {
  const input = req.body as UpdateProfileInput;
  const user = await userService.updateProfile(req.user!.id, input);
  res.status(HttpStatus.OK).json({ user: toPublicUser(user) });
});

export const becomeBreeder = asyncHandler(async (req: Request, res: Response) => {
  const input = req.body as BecomeBreederInput;
  const { user, tokens } = await userService.becomeBreeder(req.user!.id, input, getUploadedFiles(req));
  setAuthCookies(res, tokens);
  res.status(HttpStatus.CREATED).json({ user: toPublicUser(user) });
});

export const deleteMe = asyncHandler(async (req: Request, res: Response) => {
  await userService.deleteAccount(req.user!.id);
  clearAuthCookies(res);
  res.status(HttpStatus.NO_CONTENT).send();
});
