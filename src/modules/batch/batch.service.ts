import Batch from "./batch.model.js";
import Crop from "../crop/crop.model.js";
import Order from "../order/order.model.js";
import Payment from "../payment/payment.model.js";
import { BATCH_STATUS_TRANSITIONS, type TBatchStatus } from "../../utils/enums.js";
import { ExpressError } from "../../utils/errorHandler.js";

type TBatchData = Record<string, any>; // validated by the Batch model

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
  listOperatorBatches,
  createBatch,
  updateBatch,
  deleteBatch,
  changeStatus,
};
