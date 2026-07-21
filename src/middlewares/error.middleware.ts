import { NextFunction, Request, Response } from "express";
import { ApiError } from "../utils/apiError.js";
import { ZodError } from "zod";
import { Prisma } from "../../prisma/generated/prisma/client.js";
import logger from "../utils/logger.js";

export const errorMiddleware = (
  err: Error,
  req: Request,
  res: Response,
  _next: NextFunction,
) => {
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
        statusCode = 400; // or 409 Conflict if you prefer for constraint blocks

        // Extract the field name if provided in meta, e.g. "Product_categoryId_fkey (index)"
        const field =
          (err.meta?.field_name as string | undefined) ?? "related model";

        message = `Cannot complete operation: a foreign key constraint failed on (${field}). Check that the referenced item exists or that no dependent items rely on it.`;
        break;
      default:
        statusCode = 400;
        message = "Database request error";
    }
  }
  
    // Prisma: PgAdapter Error
  else if (
    err.constructor.name === "DriverAdapterError" ||
    err.name === "DriverAdapterError"
  ) {
    const rawMessage = (err as any).message || "";

    if (
      rawMessage.includes("violates RESTRICT setting of foreign key constraint")
    ) {
      statusCode = 409; // Conflict — the delete is blocked by existing dependent records
      message =
        "Cannot delete this resource because other records still depend on it.";
    } else {
      statusCode = 500;
      message = "Database error";
      logger.error({ err }, "Unhandled DriverAdapterError");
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
