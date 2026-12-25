import { InferSchemaType, Schema, model } from "mongoose";
import { TRANSACTION_STATUSES } from "../utils/enums.js";

const paymentSchema = new Schema(
  {
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, enum: ["BDT"] as const, default: "BDT" },
    status: {
      type: String,
      required: true,
      enum: { values: TRANSACTION_STATUSES, message: "Invalid payment status" },
    },
    // payment method returned by SSLCommerz, for example bKash or VISA
    cardType: { type: String, trim: true },

    // crop and batch details come from populate("orderId") or populate("batchId")
    orderId: {
      type: Schema.Types.ObjectId,
      ref: "Order",
      required: true,
      index: true,
    },
    batchId: {
      type: Schema.Types.ObjectId,
      ref: "Batch",
      required: true,
      index: true,
    },
    buyerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    operatorId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    // same as the order's tranId
    tranId: { type: String, required: true, trim: true },
    // SSLCommerz validation id (VALID payments only)
    valId: { type: String, trim: true },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    versionKey: false,
  },
);

/*
 * One order can have several records (a failed try, then a valid one), so
 * tranId is not unique on its own. But an order can only be paid once: this
 * blocks a second VALID record if the success route runs twice.
 */
paymentSchema.index(
  { tranId: 1 },
  { unique: true, partialFilterExpression: { status: "VALID" } },
);
paymentSchema.index({ tranId: 1, createdAt: -1 });
paymentSchema.index({ status: 1, createdAt: -1 });
paymentSchema.index({ operatorId: 1, status: 1 });

type TPayment = InferSchemaType<typeof paymentSchema>;

const Payment = model("Payment", paymentSchema);

export type { TPayment };
export default Payment;
