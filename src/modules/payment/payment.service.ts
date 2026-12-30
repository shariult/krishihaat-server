import Payment from "./payment.model.js";
import Order from "../order/order.model.js";
import Batch from "../batch/batch.model.js";
import { ExpressError } from "../../utils/errorHandler.js";
import {
  TRANSACTION_STATUSES,
  type TTransactionStatus,
} from "../../utils/enums.js";

export type TPaymentInput = {
  orderId: string;
  amount: number;
  stripeSessionId: string;
  paymentIntentId: string;
  method?: string;
  cardBrand?: string;
};

/*
 * Saves a paid Stripe session: payment record, batch kg and order status.
 * Safe to call again for the same session (success page refresh).
 * No transaction, so it also works on a standalone local MongoDB.
 */
async function createPayment(buyerId: string, data: TPaymentInput) {
  const { orderId, amount, stripeSessionId, paymentIntentId } = data;

  const order = await Order.findOne({ _id: orderId, buyerId });
  if (!order) throw new ExpressError("Order not found", 404);

  if (await Payment.exists({ stripeSessionId })) return order;

  if (order.paymentStatus !== "unpaid") {
    throw new ExpressError("This order is already paid", 409);
  }
  if (amount !== order.totalAmount) {
    throw new ExpressError("Amount does not match the order", 400);
  }

  // saved first: the unique indexes let only one request continue
  try {
    await Payment.create({
      orderId: order._id,
      batchId: order.batchId,
      buyerId: order.buyerId,
      operatorId: order.operatorId,
      tranId: order.tranId,
      amount,
      status: "VALID",
      method: data.method,
      cardBrand: data.cardBrand,
      stripeSessionId,
      paymentIntentId,
    });
  } catch (err: any) {
    if (err.code !== 11000) throw err;
    if (await Payment.exists({ stripeSessionId })) return order;
    throw new ExpressError("This order is already paid", 409);
  }

  // takes the kg only if the batch is still open and has enough left
  const batch = await Batch.findOneAndUpdate(
    {
      _id: order.batchId,
      status: "open",
      availableKg: { $gte: order.quantityKg },
    },
    { $inc: { availableKg: -order.quantityKg } },
    { returnDocument: "after" },
  );

  order.status = batch ? "confirmed" : "cancelled";
  order.paymentStatus = batch ? "paid" : "refund_pending";
  await order.save();

  return order;
}

async function listBuyerPayments(buyerId: string) {
  const payments = await Payment.find({ buyerId })
    .populate({
      path: "batchId",
      select: "title cropId",
      populate: { path: "cropId", select: "name" },
    })
    .sort({ createdAt: -1 })
    .lean();

  return payments.map(({ batchId, ...payment }: any) => ({
    ...payment,
    batchId: batchId?._id,
    batchTitle: batchId?.title ?? "Removed batch",
    cropName: batchId?.cropId?.name ?? "",
  }));
}

/* Every transaction for the admin, with the total of the valid ones */
async function listAllPayments(status: string) {
  const filter = TRANSACTION_STATUSES.includes(status as TTransactionStatus)
    ? { status: status as TTransactionStatus }
    : {};

  const [payments, [revenue]] = await Promise.all([
    Payment.find(filter)
      .populate({
        path: "batchId",
        select: "cropId",
        populate: { path: "cropId", select: "name" },
      })
      .populate("buyerId", "name")
      .populate("operatorId", "name")
      .sort({ createdAt: -1 })
      .lean(),
    // the total does not change with the status filter
    Payment.aggregate([
      { $match: { status: "VALID" } },
      { $group: { _id: null, total: { $sum: "$amount" } } },
    ]),
  ]);

  return {
    totalRevenue: revenue?.total ?? 0,
    payments: payments.map(
      ({ batchId, buyerId, operatorId, ...payment }: any) => ({
        ...payment,
        cropName: batchId?.cropId?.name ?? "",
        buyerName: buyerId?.name ?? "Removed user",
        operatorName: operatorId?.name ?? "Removed user",
      }),
    ),
  };
}

export default { createPayment, listBuyerPayments, listAllPayments };
