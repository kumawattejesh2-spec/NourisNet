import { RequestHandler } from "express";
import { ZodSchema } from "zod";

export const validate = (schema: ZodSchema, target: "body" | "query" | "params" = "body"): RequestHandler =>
  (req, _res, next) => {
    const result = schema.safeParse(req[target]);
    if (!result.success) return next(result.error);
    (req as any)[target] = result.data;
    next();
  };
