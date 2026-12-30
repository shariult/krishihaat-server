import type { NextFunction, Request, Response } from "express";

class ExpressError extends Error {
  statusCode: number;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
  }
}

type TController = (req: Request, res: Response) => Promise<unknown>;

function AsyncError(controller: TController) {
  return function (req: Request, res: Response, next: NextFunction) {
    controller(req, res).catch(next);
  };
}

export { ExpressError, AsyncError };
