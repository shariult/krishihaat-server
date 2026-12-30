import type { Request, Response } from "express";
import paymentService from "./payment.service.js";
import { ExpressError } from "../../utils/errorHandler.js";

/* Only the Next.js server, which has verified the Stripe session, may call this */
async function create(req: Request, res: Response) {
  const secret = process.env.PAYMENT_SECRET;
  if (!secret || req.headers["x-payment-secret"] !== secret) {
    throw new ExpressError("Payment could not be verified", 403);
  }

  const order = await paymentService.createPayment(req.user!.id!, req.body ?? {});
  res.status(201).json(order);
}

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

export default { create, listMine, listAll };
