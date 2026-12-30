import mongoose from "mongoose";

import Crop from "../modules/crop/crop.model.js";
import Batch from "../modules/batch/batch.model.js";
import Order from "../modules/order/order.model.js";
import Payment from "../modules/payment/payment.model.js";
import User from "../modules/user/user.model.js";
import { users, crops, batches, orders } from "./seedData.js";

type TSeedOrder = (typeof orders)[number];
type TSeedBatch = (typeof batches)[number];

/* Accounts are created by Better Auth (the client app), so passwords work */
async function seedUsers() {
  const ids = new Map<string, mongoose.Types.ObjectId>();

  for (const { email, password, createdAt, ...profile } of users) {
    let user = await User.findOne({ email });

    if (!user) {
      const res = await fetch(`${process.env.CLIENT_URL}/api/auth/sign-up/email`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Origin: String(process.env.CLIENT_URL),
        },
        body: JSON.stringify({
          email,
          password,
          name: profile.name,
          role: profile.role === "operator" ? "operator" : "user",
          farmName: profile.farmName,
        }),
      });
      if (!res.ok) {
        throw new Error(`Signup failed for ${email}: ${await res.text()}`);
      }
      user = await User.findOne({ email });
    }

    if (!user) {
      throw new Error(
        `${email} not found. Client and server must use the same database.`,
      );
    }

    // sets what signup is not allowed to set (admin role, verification)
    await User.updateOne(
      { _id: user._id },
      { ...profile, createdAt: new Date(createdAt) },
    );
    ids.set(email, user._id);
  }

  return ids;
}

/*
 * The listed orders don't add up to every batch's sold kg,
 * so this adds one more order for the difference.
 */
function getAllOrders() {
  const extra: TSeedOrder[] = [];

  batches.forEach(function (batch: TSeedBatch, index) {
    const listed = orders
      .filter((o) => o.batch === batch.key && o.paymentStatus !== "unpaid")
      .reduce((sum, o) => sum + o.qty, 0);
    const qty = batch.totalKg - batch.availableKg - listed;
    if (qty <= 0) return;

    const isCancelled = batch.status === "cancelled";

    extra.push({
      batch: batch.key,
      buyer: index % 2 ? "imran@example.com" : "sadia@example.com",
      qty,
      status: batch.status === "open" ? "confirmed" : batch.status,
      paymentStatus: isCancelled ? "refund_pending" : "paid",
      tranId: `KH-SEED-${batch.key.toUpperCase()}`,
      createdAt: batch.createdAt,
      cardBrand: "visa",
    });
  });

  return [...orders, ...extra];
}

/* Returns seeded: false when data exists and reset is not set */
async function runSeed(reset: boolean) {
  if (mongoose.connection.readyState !== 1) {
    throw new Error("No database connection, check MONGODB_URI");
  }

  const existing =
    (await Crop.countDocuments()) +
    (await Batch.countDocuments()) +
    (await Order.countDocuments()) +
    (await Payment.countDocuments());

  if (existing > 0 && !reset) {
    return { seeded: false, message: "Data already exists." };
  }

  // checked before deleting: the Batch model rejects these on insert
  const expired = batches.some(
    (b) => b.status === "open" && new Date(b.harvestDate) <= new Date(),
  );
  if (expired) {
    throw new Error(
      "Seed data is out of date: update the past harvest dates in seedData.ts",
    );
  }

  const userIds = await seedUsers();

  for (const model of [Crop, Batch, Order, Payment]) {
    await (model as mongoose.Model<any>).deleteMany({});
    await model.syncIndexes();
  }

  // timestamps: false keeps the createdAt dates written here
  const options = { timestamps: false };

  const cropDocs = await Crop.insertMany(
    crops.map((c) => ({ ...c, createdAt: new Date(c.createdAt) })) as any[],
    options,
  );
  const cropIds = new Map(cropDocs.map((c) => [c.name, c._id]));

  const batchIds = new Map<string, mongoose.Types.ObjectId>();
  for (const { key, crop, operator, ...data } of batches) {
    const [doc] = await Batch.insertMany(
      [
        {
          ...data,
          harvestDate: new Date(data.harvestDate),
          createdAt: new Date(data.createdAt),
          cropId: cropIds.get(crop),
          operatorId: userIds.get(operator),
        },
      ] as any[],
      options,
    );
    batchIds.set(key, doc!._id);
  }

  for (const item of getAllOrders()) {
    const batch = batches.find((b) => b.key === item.batch)!;
    const buyer = users.find((u) => u.email === item.buyer)!;
    const createdAt = new Date(item.createdAt);
    const ids = {
      batchId: batchIds.get(batch.key),
      buyerId: userIds.get(buyer.email),
      operatorId: userIds.get(batch.operator),
    };
    const totalAmount = item.qty * batch.pricePerKg + batch.deliveryCharge;

    const [order] = await Order.insertMany(
      [
        {
          ...ids,
          buyerPhone: buyer.phone,
          deliveryAddress: buyer.address,
          deliveryDistrict: buyer.district,
          quantityKg: item.qty,
          pricePerKg: batch.pricePerKg,
          deliveryCharge: batch.deliveryCharge,
          totalAmount,
          status: item.status,
          paymentStatus: item.paymentStatus,
          tranId: item.tranId,
          createdAt,
        },
      ] as any[],
      options,
    );

    // a paid order (also one waiting for a refund) has a VALID transaction
    const status =
      item.paymentStatus !== "unpaid"
        ? "VALID"
        : item.status === "failed"
          ? "FAILED"
          : "CANCELLED";

    await Payment.insertMany(
      [
        {
          ...ids,
          orderId: order!._id,
          amount: totalAmount,
          status,
          method: "card",
          cardBrand: item.cardBrand,
          tranId: item.tranId,
          // made-up Stripe ids: these orders cannot be refunded in Stripe
          stripeSessionId: `cs_test_seed_${item.tranId}`,
          paymentIntentId:
            status === "VALID" ? `pi_seed_${item.tranId}` : undefined,
          createdAt,
        },
      ] as any[],
      options,
    );
  }

  return {
    seeded: true,
    message: `Seeded ${userIds.size} users, ${cropDocs.length} crops, ${batchIds.size} batches, ${await Order.countDocuments()} orders.`,
  };
}

export default runSeed;
