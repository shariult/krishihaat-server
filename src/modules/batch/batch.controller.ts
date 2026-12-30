import type { Request, Response } from "express";
import batchService from "./batch.service.js";

const EDITABLE_FIELDS = [
  "title",
  "description",
  "image",
  "district",
  "harvestDate",
  "totalKg",
  "pricePerKg",
  "minOrderKg",
  "deliveryCharge",
];

/* Only these fields are taken from the request body */
function pickFields(body: any = {}, fields: string[]) {
  return Object.fromEntries(
    fields.filter((key) => body[key] !== undefined).map((key) => [key, body[key]]),
  );
}

async function listOwn(req: Request, res: Response) {
  const batches = await batchService.listOperatorBatches(req.user!.id!);
  res.json(batches);
}

async function create(req: Request, res: Response) {
  const data = pickFields(req.body, [...EDITABLE_FIELDS, "cropId"]);
  const batch = await batchService.createBatch(req.user!.id!, data);
  res.status(201).json(batch);
}

async function update(req: Request, res: Response) {
  const batch = await batchService.updateBatch(
    String(req.params.id),
    req.user!.id!,
    pickFields(req.body, EDITABLE_FIELDS), // the crop cannot be changed
  );
  res.json(batch);
}

async function remove(req: Request, res: Response) {
  const batch = await batchService.deleteBatch(
    String(req.params.id),
    req.user!.id!,
  );
  res.json(batch);
}

async function changeStatus(req: Request, res: Response) {
  const batch = await batchService.changeStatus(
    String(req.params.id),
    req.user!.id!,
    req.body?.status,
  );
  res.json(batch);
}

export default { listOwn, create, update, remove, changeStatus };
