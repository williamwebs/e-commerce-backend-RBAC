import { NextFunction, Request, Response } from "express";
import { ApiError } from "../utils/apiError.js";
import { ZodError } from "zod";
import { Prisma } from "../../prisma/generated/prisma/client.js";
import logger from "../utils/logger.js";

export const errorMiddleware = (err: Error, req: Request, res: Response, _next:NextFunction) => {
  let statusCode = 500;
  let message = err.message || "Server error";

  logger.error({ err, path: req.path, method: req.method }, "Request Error");

  if (err instanceof ApiError) {
    statusCode = err.statusCode;
    message = err.message;
  }

  // Prisma: known request errors
  else if (err instanceof Prisma.PrismaClientKnownRequestError) {
    switch (err.code) {
      case "P2002": // unique constraint violation
        statusCode = 400;
        message = `Duplicate value for field: ${(err.meta?.target as string[] | undefined)?.join(", ") ?? "unknown"}`;
        break;
      case "P2025": // record not found (e.g. update/delete on missing row)
        statusCode = 404;
        message = "Resource not found";
        break;
      case "P2003": // foreign key constraint failed
        statusCode = 400;
        message = "Related resource does not exist";
        break;
      default:
        statusCode = 400;
        message = "Database request error";
    }
  }

  // Prisma: validation errors
  else if (err instanceof Prisma.PrismaClientValidationError) {
    statusCode = 400;
    message = "Invalid data provided";
  }

  // zod validation errors
  else if (err instanceof ZodError) {
    statusCode = 400;
    message = err.issues.map((e) => e.message).join(", ");
  }

  return res.status(statusCode).json({
    success: false,
    error: message,
  });
};
