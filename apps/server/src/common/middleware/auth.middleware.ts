import { Request, Response, NextFunction } from "express";
import { ApiError } from "@/common/errors/ApiError.js";
import { verifyAccessToken } from "@/common/utils/jwt.js";

export const protect = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const authHeader =
    req.headers.authorization;

  if (
    !authHeader ||
    !authHeader.startsWith("Bearer ")
  ) {
    throw new ApiError(
      401,
      "Unauthorized"
    );
  }

  const token =
    authHeader.split(" ")[1];

  const decoded =
    verifyAccessToken(token);

  req.user = {
    userId: decoded.userId,
  };

  next();
};