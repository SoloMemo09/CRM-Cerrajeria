import type { RequestHandler } from 'express';
import type { ZodType } from 'zod';

export function validateBody(schema: ZodType): RequestHandler {
  return (req, _res, next) => {
    try {
      const body = schema.parse(req.body);
      req.validated = { ...req.validated, body };
      next();
    } catch (error) {
      next(error);
    }
  };
}
