import { Request, Response, NextFunction, RequestHandler } from "express";
import { ZodType, ZodError } from "zod";

// Generic validator — pass it any Zod schema shaped like { body?, query?, params? }
// It checks the incoming request against that schema before the controller ever runs.
export const validate = (schema: ZodType): RequestHandler => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = schema.parse({
        body: req.body,
        query: req.query,
        params: req.params,
      }) as { body?: unknown; query?: unknown; params?: unknown };

      // Overwrite with parsed data — this applies any Zod transforms/coercions
      // (e.g. z.coerce.number() turning "2" into 2) so the controller gets clean data
      if (parsed.body) req.body = parsed.body;
      if (parsed.query) Object.assign(req.query, parsed.query);
      if (parsed.params) req.params = parsed.params as any;

      next();
    } catch (err) {
      if (err instanceof ZodError) {
        return res.status(400).json({
          success: false,
          error: err.issues
            .map((e) => `${e.path.join(".")}: ${e.message}`)
            .join(", "),
        });
      }
      next(err);
    }
  };
};
