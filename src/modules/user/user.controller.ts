import type { Request, Response } from "express";
import userService from "./user.service.js";
import { ExpressError } from "../../utils/errorHandler.js";

async function list(req: Request, res: Response) {
  const users = await userService.listUsers(String(req.query.role ?? ""));
  res.json(users);
}

async function verify(req: Request, res: Response) {
  const isVerified = req.body?.isVerified;
  if (typeof isVerified !== "boolean") {
    throw new ExpressError("isVerified must be true or false", 400);
  }

  const user = await userService.setVerified(String(req.params.id), isVerified);
  res.json(user);
}

export default { list, verify };
