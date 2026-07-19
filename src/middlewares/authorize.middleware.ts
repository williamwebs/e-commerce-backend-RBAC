import { NextFunction, Request, Response } from "express";
import { UserRole } from "../types/index.js";
import { ApiError } from "../utils/apiError.js";

export const authorize = (...allowedRoles: UserRole[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    // 1. Ensure the user is authenticated first
    if (!req.user) return next(new ApiError(401, "Authetication required"));

    // 2. Check if the user's role is permitted
    if (!allowedRoles.includes(req.user.role as UserRole)) {
      return next(
        new ApiError(
          403,
          "Forbidden: You do not have permission to access this resource",
        ),
      );
    }
    next();
  };
};
