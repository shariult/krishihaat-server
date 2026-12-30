import { Types } from "mongoose";
import Batch from "./batch.model.js";
import Crop from "../crop/crop.model.js";
import Order from "../order/order.model.js";
import Payment from "../payment/payment.model.js";
import { BATCH_STATUSES, BATCH_STATUS_TRANSITIONS, type TBatchStatus } from "../../utils/enums.js";
import { ExpressError } from "../../utils/errorHandler.js";

type TBatchData = Record<string, any>; // validated by the Batch model

const SORT_OPTIONS: Record<string, Record<string, 1 | -1>> = {
  newest: { createdAt: -1 },
  "price-asc": { pricePerKg: 1 },
  "price-desc": { pricePerKg: -1 },
  "harvest-soonest": { harvestDate: 1 },
};

type TBatchQuery = {
  search: string;
  category: string;
  district: string;
  sort: string;
  page: number;
  limit: number;
  inStock: boolean;
};

/* Stops characters like "(" in a search from being read as a regex */
function escapeRegex(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/* Flattens the crop and operator, without private details such as email */
function toPublicBatch({ cropId, operatorId, ...batch }: any) {
  return {
    ...batch,
    cropId: cropId?._id,
    cropName: cropId?.name ?? "",
    category: cropId?.category ?? "",
    operatorId: operatorId?._id,
    operatorName: operatorId?.name ?? "",
    farmName: operatorId?.farmName ?? "",
    operatorDistrict: operatorId?.district ?? "",
  };
}

async function listPublicBatches(query: TBatchQuery) {
  const { search, category, district, sort, page, limit, inStock } = query;
  const filter: Record<string, unknown> = { status: "open" };

  if (district) filter.district = district;
  if (inStock) filter.availableKg = { $gt: 0 };

  // category and crop name live in the crops collection
  if (category) {
    const cropIds = await Crop.find({ category: category as any }).distinct("_id");
    filter.cropId = { $in: cropIds };
  }
  if (search) {
    const regex = new RegExp(escapeRegex(search), "i");
    const cropIds = await Crop.find({ name: regex }).distinct("_id");
    filter.$or = [{ title: regex }, { cropId: { $in: cropIds } }];
  }

  // _id keeps the order stable between pages when values are equal
  const sortBy = { ...(SORT_OPTIONS[sort] ?? SORT_OPTIONS.newest), _id: 1 as const };

  const [batches, total] = await Promise.all([
    Batch.find(filter)
      .populate("cropId", "name category")
      .populate("operatorId", "name farmName district")
      .sort(sortBy)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Batch.countDocuments(filter),
  ]);

  return {
    batches: batches.map(toPublicBatch),
    total,
    page,
    totalPages: Math.ceil(total / limit),
  };
}

async function getPublicBatch(id: string) {
  const batch = await Batch.findById(id)
    .populate("cropId", "name category")
    .populate("operatorId", "name farmName district")
    .lean();
  if (!batch) throw new ExpressError("Batch not found", 404);

  return toPublicBatch(batch);
}

/* An operator can only reach their own batches */
async function findOwnBatch(id: string, operatorId: string) {
  const batch = await Batch.findOne({ _id: id, operatorId });
  if (!batch) throw new ExpressError("Batch not found", 404);
  return batch;
}

async function listOperatorBatches(operatorId: string) {
  return Batch.find({ operatorId })
    .populate("cropId", "name category")
    .sort({ createdAt: -1 });
}

async function getOperatorStats(operatorId: string) {
  // aggregate() does not convert strings to ObjectId by itself
  const match = { operatorId: new Types.ObjectId(operatorId) };

  const [[batchStats], [paymentStats]] = await Promise.all([
    Batch.aggregate([
      { $match: match },
      {
        $group: {
          _id: null,
          totalBatches: { $sum: 1 },
          openBatches: { $sum: { $cond: [{ $eq: ["$status", "open"] }, 1, 0] } },
          totalKgSold: { $sum: { $subtract: ["$totalKg", "$availableKg"] } },
        },
      },
    ]),
    Payment.aggregate([
      { $match: { ...match, status: "VALID" } },
      { $group: { _id: null, totalRevenue: { $sum: "$amount" } } },
    ]),
  ]);

  return {
    totalBatches: batchStats?.totalBatches ?? 0,
    openBatches: batchStats?.openBatches ?? 0,
    totalKgSold: batchStats?.totalKgSold ?? 0,
    totalRevenue: paymentStats?.totalRevenue ?? 0,
  };
}

/* The buyer list of one batch, with its revenue */
async function getBatchOrders(id: string, operatorId: string) {
  const batch = await findOwnBatch(id, operatorId);

  const [orders, [paymentStats]] = await Promise.all([
    Order.find({ batchId: batch._id })
      .populate("buyerId", "name")
      .sort({ createdAt: -1 })
      .lean(),
    Payment.aggregate([
      { $match: { batchId: batch._id, status: "VALID" } },
      { $group: { _id: null, revenue: { $sum: "$amount" } } },
    ]),
  ]);

  return {
    batch,
    revenue: paymentStats?.revenue ?? 0,
    orders: orders.map(({ buyerId: buyer, ...order }: any) => ({
      ...order,
      buyerId: buyer?._id,
      buyerName: buyer?.name ?? "Removed user",
    })),
  };
}

/* Read-only list for the admin */
async function listAllBatches(status: string) {
  const filter = BATCH_STATUSES.includes(status as TBatchStatus)
    ? { status: status as TBatchStatus }
    : {};

  const batches = await Batch.find(filter)
    .populate("cropId", "name category")
    .populate("operatorId", "name farmName district")
    .sort({ createdAt: -1 })
    .lean();

  return batches.map(toPublicBatch);
}

async function createBatch(operatorId: string, data: TBatchData) {
  const crop = await Crop.findById(data.cropId);
  if (!crop?.isActive) {
    throw new ExpressError("Choose an active crop", 400);
  }

  return Batch.create({
    ...data,
    availableKg: data.totalKg,
    status: "open",
    operatorId,
  });
}

async function updateBatch(id: string, operatorId: string, data: TBatchData) {
  const batch = await findOwnBatch(id, operatorId);
  if (batch.status !== "open") {
    throw new ExpressError("Only open batches can be edited", 409);
  }

  const oldAvailableKg = batch.availableKg;
  const soldKg = batch.totalKg - batch.availableKg;
  const oldHarvestDate = batch.harvestDate.getTime();

  batch.set(data);

  if (batch.totalKg < soldKg) {
    throw new ExpressError(`${soldKg} kg is already sold`, 400);
  }
  if (
    batch.harvestDate.getTime() !== oldHarvestDate &&
    batch.harvestDate.getTime() <= Date.now()
  ) {
    throw new ExpressError("Harvest date must be in the future", 400);
  }
  batch.availableKg = batch.totalKg - soldKg;
  await batch.validate();

  // fails if an order was paid while the operator was editing
  const result = await Batch.updateOne(
    { _id: batch._id, status: "open", availableKg: oldAvailableKg },
    { ...data, availableKg: batch.availableKg },
  );
  if (result.matchedCount === 0) {
    throw new ExpressError("The batch has just changed, please try again", 409);
  }

  return batch;
}

async function deleteBatch(id: string, operatorId: string) {
  const batch = await findOwnBatch(id, operatorId);

  // confirmed, dispatched, delivered and refund pending orders are all paid
  const hasPaidOrders = await Order.exists({
    batchId: batch._id,
    paymentStatus: { $ne: "unpaid" },
  });
  if (hasPaidOrders) {
    throw new ExpressError("A batch with paid orders cannot be deleted", 409);
  }

  // unpaid orders and their failed transactions would point to nothing
  await Payment.deleteMany({ batchId: batch._id });
  await Order.deleteMany({ batchId: batch._id });
  await batch.deleteOne();

  return batch;
}

async function changeStatus(id: string, operatorId: string, status: unknown) {
  const batch = await findOwnBatch(id, operatorId);
  const current = batch.status as TBatchStatus;
  const next = status as TBatchStatus;

  if (!BATCH_STATUS_TRANSITIONS[current].includes(next)) {
    throw new ExpressError(
      `Cannot change the status from ${current} to ${String(status)}`,
      409,
    );
  }

  // the status in the filter stops two requests from both succeeding
  const updated = await Batch.findOneAndUpdate(
    { _id: batch._id, status: current },
    { status: next },
    { returnDocument: "after" },
  );
  if (!updated) {
    throw new ExpressError("The batch has just changed, please try again", 409);
  }

  if (next === "cancelled") {
    await Order.updateMany(
      { batchId: batch._id, status: "confirmed" },
      { status: "cancelled", paymentStatus: "refund_pending" },
    );
  } else {
    // dispatched: from confirmed, delivered: from dispatched
    const from = next === "dispatched" ? "confirmed" : "dispatched";
    await Order.updateMany(
      { batchId: batch._id, status: from },
      { status: next as "dispatched" | "delivered" },
    );
  }

  return updated;
}

export default {
  listAllBatches,
  getOperatorStats,
  getBatchOrders,
  listPublicBatches,
  getPublicBatch,
  listOperatorBatches,
  createBatch,
  updateBatch,
  deleteBatch,
  changeStatus,
};
