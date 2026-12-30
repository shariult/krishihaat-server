import type { Request, Response } from "express";
import cropService from "./crop.service.js";

async function list(req: Request, res: Response) {
  const crops = await cropService.listActiveCrops();
  res.json(crops);
}

export default { list };
