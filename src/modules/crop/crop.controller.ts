import type { Request, Response } from "express";
import cropService from "./crop.service.js";

/* Only these fields are taken from the request body */
function pickCropData(body: any = {}) {
  const { name, category, image, season, description, isActive } = body;
  const data = { name, category, image, season, description, isActive };

  return Object.fromEntries(
    Object.entries(data).filter(([, value]) => value !== undefined),
  );
}

async function list(req: Request, res: Response) {
  const crops = await cropService.listActiveCrops();
  res.json(crops);
}

async function listAll(req: Request, res: Response) {
  const crops = await cropService.listAllCrops();
  res.json(crops);
}

async function create(req: Request, res: Response) {
  const crop = await cropService.createCrop(pickCropData(req.body));
  res.status(201).json(crop);
}

async function update(req: Request, res: Response) {
  const crop = await cropService.updateCrop(
    String(req.params.id),
    pickCropData(req.body),
  );
  res.json(crop);
}

async function remove(req: Request, res: Response) {
  const crop = await cropService.deleteCrop(String(req.params.id));
  res.json(crop);
}

export default { list, listAll, create, update, remove };
