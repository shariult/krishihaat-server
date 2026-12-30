import Payment from "./payment.model.js";
import {
  TRANSACTION_STATUSES,
  type TTransactionStatus,
} from "../../utils/enums.js";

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

export default { listBuyerPayments, listAllPayments };
