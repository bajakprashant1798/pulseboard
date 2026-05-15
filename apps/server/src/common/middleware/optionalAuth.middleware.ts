import { Request, Response, NextFunction } from "express";

import { verifyAccessToken } from "@/common/utils/jwt.js";

export const optionalAuth = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const authHeader =
    req.headers.authorization;

  if (
    authHeader &&
    authHeader.startsWith("Bearer ")
  ) {
    try {
      const token =
        authHeader.split(" ")[1];

      const decoded =
        verifyAccessToken(token);

      req.user = {
        userId: decoded.userId,
      };
    } catch {
      //
    }
  }

  next();
};