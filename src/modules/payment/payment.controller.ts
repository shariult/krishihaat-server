import type { Request, Response } from "express";
import paymentService from "./payment.service.js";

async function listMine(req: Request, res: Response) {
  const payments = await paymentService.listBuyerPayments(req.user!.id!);
  res.json(payments);
}

async function listAll(req: Request, res: Response) {
  const result = await paymentService.listAllPayments(
    String(req.query.status ?? ""),
  );
  res.json(result);
}

export default { listMine, listAll };
