import type { Request, Response } from "express";
import orderService from "./order.service.js";

async function create(req: Request, res: Response) {
  const order = await orderService.createOrder(req.user!.id!, req.body ?? {});
  res.status(201).json(order);
}

async function listMine(req: Request, res: Response) {
  const orders = await orderService.listBuyerOrders(
    req.user!.id!,
    String(req.query.status ?? ""),
  );
  res.json(orders);
}

async function myStats(req: Request, res: Response) {
  const stats = await orderService.getBuyerStats(req.user!.id!);
  res.json(stats);
}

export default { create, listMine, myStats };
