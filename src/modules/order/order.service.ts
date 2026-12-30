import { randomBytes } from "node:crypto";
import { isValidObjectId } from "mongoose";

import Order from "./order.model.js";
import Batch from "../batch/batch.model.js";
import { ORDER_STATUSES } from "../../utils/enums.js";
import { ExpressError } from "../../utils/errorHandler.js";

type TOrderBody = {
  batchId?: unknown;
  buyerPhone?: unknown;
  deliveryAddress?: unknown;
  deliveryDistrict?: unknown;
  quantityKg?: unknown;
};

/* for example KH-261230-9F3A1C */
function createTranId() {
  const date = new Date().toISOString().slice(2, 10).replaceAll("-", "");
  return `KH-${date}-${randomBytes(3).toString("hex").toUpperCase()}`;
}

/* The order stays pending and unpaid; kg are only reduced after payment */
async function createOrder(buyerId: string, body: TOrderBody) {
  const { batchId, quantityKg } = body;
  const buyerPhone = String(body.buyerPhone ?? "").trim();

  if (!isValidObjectId(batchId)) {
    throw new ExpressError("Invalid batch", 400);
  }
  if (buyerPhone.length < 11) {
    throw new ExpressError("Enter a valid phone number", 400);
  }
  if (typeof quantityKg !== "number" || !Number.isInteger(quantityKg)) {
    throw new ExpressError("Quantity must be a whole number", 400);
  }

  const batch = await Batch.findById(String(batchId));
  if (!batch) throw new ExpressError("Batch not found", 404);
  if (batch.status !== "open") {
    throw new ExpressError("This batch is not open for orders", 400);
  }
  if (quantityKg < batch.minOrderKg) {
    throw new ExpressError(`Minimum order is ${batch.minOrderKg} kg`, 400);
  }
  if (quantityKg > batch.availableKg) {
    throw new ExpressError(`Only ${batch.availableKg} kg is available`, 400);
  }

  // prices and ids come from the database, never from the request
  return Order.create({
    batchId: batch._id,
    buyerId,
    operatorId: batch.operatorId,
    buyerPhone,
    deliveryAddress: String(body.deliveryAddress ?? ""),
    // the model rejects a district that is not in the list
    deliveryDistrict: String(body.deliveryDistrict ?? "") as any,
    quantityKg,
    pricePerKg: batch.pricePerKg,
    deliveryCharge: batch.deliveryCharge,
    totalAmount: quantityKg * batch.pricePerKg + batch.deliveryCharge,
    tranId: createTranId(),
  });
}

/* adds the batch, crop and farm details the buyer pages show */
const batchDetails = {
  path: "batchId",
  select: "title image harvestDate status availableKg cropId operatorId",
  populate: [
    { path: "cropId", select: "name" },
    { path: "operatorId", select: "farmName" },
  ],
};

function toBuyerOrder({ batchId, ...order }: any) {
  return {
    ...order,
    batchId: batchId?._id,
    batchTitle: batchId?.title ?? "Removed batch",
    image: batchId?.image ?? "",
    harvestDate: batchId?.harvestDate ?? order.createdAt,
    batchStatus: batchId?.status,
    availableKg: batchId?.availableKg ?? 0,
    cropName: batchId?.cropId?.name ?? "",
    farmName: batchId?.operatorId?.farmName ?? "",
  };
}

async function listBuyerOrders(buyerId: string, status: string) {
  const filter = ORDER_STATUSES.find((item) => item === status);

  const orders = await Order.find(
    filter ? { buyerId, status: filter } : { buyerId },
  )
    .populate(batchDetails)
    .sort({ createdAt: -1 })
    .lean();

  return orders.map(toBuyerOrder);
}

async function getBuyerOrder(id: string, buyerId: string) {
  const order = isValidObjectId(id)
    ? await Order.findOne({ _id: id, buyerId }).populate(batchDetails).lean()
    : null;
  if (!order) throw new ExpressError("Order not found", 404);

  return toBuyerOrder(order);
}

/* Kg and money count paid orders only */
async function getBuyerStats(buyerId: string) {
  const orders = await Order.find({ buyerId })
    .select("status paymentStatus quantityKg totalAmount")
    .lean();

  const paid = orders.filter((o) => o.paymentStatus === "paid");

  return {
    totalOrders: orders.length,
    activeOrders: orders.filter(
      (o) => o.status === "confirmed" || o.status === "dispatched",
    ).length,
    totalKg: paid.reduce((sum, o) => sum + o.quantityKg, 0),
    totalSpent: paid.reduce((sum, o) => sum + o.totalAmount, 0),
  };
}

export default {
  createOrder,
  listBuyerOrders,
  getBuyerOrder,
  getBuyerStats,
};
