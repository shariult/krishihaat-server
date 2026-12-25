import type { Request, Response, NextFunction } from "express";

import joiSchemas from "../utils/joiSchemas.js";
import { ExpressError } from "../utils/errorHandler.js";

function validateUser(req: Request, res: Response, next: NextFunction) {
  const validate = joiSchemas.userJoiSchema.validate(req.body);
  if (validate.error) {
    throw new ExpressError(validate.error.message, 400);
  } else {
    next();
  }
}

function validateSignIn(req: Request, res: Response, next: NextFunction) {
  const validate = joiSchemas.signInJoiSchema.validate(req.body);
  if (validate.error) {
    throw new ExpressError(validate.error.message, 400);
  } else {
    next();
  }
}

export default { validateUser, validateSignIn };
