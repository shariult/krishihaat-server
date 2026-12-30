import { InferSchemaType, Schema, model } from "mongoose";
import { TRANSACTION_STATUSES } from "../../utils/enums.js";

const paymentSchema = new Schema(
  {
    amount: { type: Number, required: true, min: 0 },
    currency: { type: String, enum: ["BDT"] as const, default: "BDT" },
    status: {
      type: String,
      required: true,
      enum: { values: TRANSACTION_STATUSES, message: "Invalid payment status" },
    },
    // payment method details returned by Stripe, for example "card" and "visa"
    method: { type: String, trim: true },
    cardBrand: { type: String, trim: true },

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
    // Stripe Checkout Session id
    stripeSessionId: { type: String, required: true, trim: true },
    // Stripe Payment Intent id (set once the payment is paid)
    paymentIntentId: { type: String, trim: true },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    versionKey: false,
  },
);

/*
 * One order can have several records (a failed try, then a valid one), so
 * tranId is not unique on its own. But an order can only be paid once: this
 * blocks a second VALID record if the success page is loaded twice.
 */
paymentSchema.index(
  { tranId: 1 },
  { unique: true, partialFilterExpression: { status: "VALID" } },
);
paymentSchema.index({ tranId: 1, createdAt: -1 });
paymentSchema.index({ stripeSessionId: 1 }, { unique: true });
paymentSchema.index({ status: 1, createdAt: -1 });
paymentSchema.index({ operatorId: 1, status: 1 });

type TPayment = InferSchemaType<typeof paymentSchema>;

const Payment = model("Payment", paymentSchema);

export type { TPayment };
export default Payment;
