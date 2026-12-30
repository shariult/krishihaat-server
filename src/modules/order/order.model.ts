import { InferSchemaType, Schema, model } from "mongoose";
import {
  DISTRICTS,
  ORDER_PAYMENT_STATUSES,
  ORDER_STATUSES,
} from "../../utils/enums.js";

const orderSchema = new Schema(
  {
    buyerPhone: {
      type: String,
      required: [true, "Phone is required"],
      trim: true,
    },

    deliveryAddress: {
      type: String,
      required: [true, "Delivery address is required"],
      trim: true,
    },

    deliveryDistrict: {
      type: String,
      required: [true, "Delivery district is required"],
      enum: { values: DISTRICTS, message: "Invalid district" },
    },

    quantityKg: {
      type: Number,
      required: [true, "Quantity is required"],
      min: [1, "Quantity must be at least 1 kg"],
      validate: {
        validator: Number.isInteger,
        message: "Quantity must be a whole number",
      },
    },

    pricePerKg: { type: Number, required: true, min: 1 }, // price at order time: the operator can edit the batch price later

    deliveryCharge: { type: Number, required: true, min: 0 },

    totalAmount: { type: Number, required: true, min: 0 },

    status: { type: String, enum: ORDER_STATUSES, default: "pending" },

    paymentStatus: {
      type: String,
      enum: ORDER_PAYMENT_STATUSES,
      default: "unpaid",
    },

    tranId: { type: String, required: true, unique: true, trim: true },

    batchId: {
      type: Schema.Types.ObjectId,
      ref: "Batch",
      required: true,
      index: true,
    }, // batch details (title, image, harvest date, crop) come from populate("batchId")

    buyerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    }, // buyer name and email come from populate("buyerId")

    operatorId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    }, // the batch's operator, kept here so "orders of this operator" is one query
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    versionKey: false,
  },
);

/* Never trust the client amount: recalculate before every validation */
orderSchema.pre("validate", function () {
  this.totalAmount = this.quantityKg * this.pricePerKg + this.deliveryCharge;
});

/* Order lists: the buyer's orders, and the orders of one batch */
orderSchema.index({ buyerId: 1, createdAt: -1 });
orderSchema.index({ batchId: 1, status: 1 });
orderSchema.index({ operatorId: 1, createdAt: -1 });

type TOrder = InferSchemaType<typeof orderSchema>;

const Order = model("Order", orderSchema);

export type { TOrder };
export default Order;
