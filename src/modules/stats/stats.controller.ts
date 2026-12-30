import type { Request, Response } from "express";
import statsService from "./stats.service.js";

async function admin(req: Request, res: Response) {
  const stats = await statsService.getAdminStats();
  res.json(stats);
}

export default { admin };
