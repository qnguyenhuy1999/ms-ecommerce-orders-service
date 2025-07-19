import { NextFunction, Request, Response } from "express";
import { ZodSchema } from "zod";

const validateRequest = <T>(schema: ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      schema.parse({
        body: req.body as T,
        query: req.query,
        params: req.params,
        headers: req.headers,
      });
      next();
    } catch (err) {
      next(err);
    }
  };
};

export { validateRequest };
