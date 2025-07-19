import { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";

import { VALIDATE_MESSAGE } from "@constants";
import { EHttpStatusCode } from "@enums";
import { MiddlewareError } from "@models";

const serverErrorMiddleware = (err: MiddlewareError, req: Request, res: Response) => {
  if (err instanceof AggregateError) {
    if (Array.isArray(err.errors)) {
      err.errors.forEach((subErr: MiddlewareError, idx: number) => {
        console.error(`  [${idx + 1}]`, subErr?.stack || subErr);
      });
    }
  } else {
    console.error(`[Error]`, err.stack || err);
  }

  res.status(EHttpStatusCode.InternalServerError).json({
    status: EHttpStatusCode.InternalServerError,
    message: err.message,
    data: null,
  });
};

const errorMiddleware = (err: any, req: Request, res: Response, next: NextFunction) => {
  if (err instanceof ZodError) {
    return res.status(EHttpStatusCode.BadRequest).json({
      status: EHttpStatusCode.BadRequest,
      message: VALIDATE_MESSAGE.common,
      data: err.errors.map((e) => ({
        path: e.path.join("."),
        message: e.message,
      })),
    });
  } else {
    next(err);
  }
};

export { errorMiddleware, serverErrorMiddleware };
