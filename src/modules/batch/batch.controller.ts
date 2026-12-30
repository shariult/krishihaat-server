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

async function list(req: Request, res: Response) {
  const text = (value: unknown) => (typeof value === "string" ? value.trim() : "");
  const { search, category, district, sort, page, limit, inStock } = req.query;

  const result = await batchService.listPublicBatches({
    search: text(search),
    category: text(category),
    district: text(district),
    sort: text(sort),
    page: Math.max(1, Math.floor(Number(page)) || 1),
    limit: Math.min(50, Math.max(1, Math.floor(Number(limit)) || 9)),
    inStock: inStock === "true",
  });
  res.json(result);
}

async function getOne(req: Request, res: Response) {
  const batch = await batchService.getPublicBatch(String(req.params.id));
  res.json(batch);
}

async function listOwn(req: Request, res: Response) {
  const batches = await batchService.listOperatorBatches(req.user!.id!);
  res.json(batches);
}

async function operatorStats(req: Request, res: Response) {
  const stats = await batchService.getOperatorStats(req.user!.id!);
  res.json(stats);
}

async function listOrders(req: Request, res: Response) {
  const result = await batchService.getBatchOrders(
    String(req.params.id),
    req.user!.id!,
  );
  res.json(result);
}

async function listAll(req: Request, res: Response) {
  const batches = await batchService.listAllBatches(
    String(req.query.status ?? ""),
  );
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

export default { listAll, operatorStats, listOrders, list, getOne, listOwn, create, update, remove, changeStatus };
