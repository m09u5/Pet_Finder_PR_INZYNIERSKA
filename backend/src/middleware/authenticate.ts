import type { NextFunction, Request, Response } from "express";
import { findAccessTokenPayload, readAccessToken, type AccessTokenPayload } from "../utils/jwt";

export function authenticate(req: Request, _res: Response, next: NextFunction) {
  const payload = readAccessToken(req.cookies?.access_token as string | undefined);
  req.user = toRequestUser(payload);
  next();
}

export function authenticateIfPresent(req: Request, _res: Response, next: NextFunction) {
  const payload = findAccessTokenPayload(req.cookies?.access_token as string | undefined);
  req.user = payload ? toRequestUser(payload) : undefined;
  next();
}

function toRequestUser({ sub, role, email }: AccessTokenPayload) {
  return { id: sub, role, email };
}
